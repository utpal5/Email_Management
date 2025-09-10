import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SyncProgress, SyncStatus } from './schemas/sync-progress.schema';
import { EmailMessage } from './schemas/email-message.schema';
import { EmailAccountService } from '../email-account/email-account.service';
import { ImapService } from '../imap/imap.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { EmailMessage as IEmailMessage } from '../common/interfaces/email.interface';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);
  private activeSyncs: Set<string> = new Set();

  constructor(
    @InjectModel(SyncProgress.name) private syncProgressModel: Model<SyncProgress>,
    @InjectModel(EmailMessage.name) private emailMessageModel: Model<EmailMessage>,
    private emailAccountService: EmailAccountService,
    private imapService: ImapService,
    private analyticsService: AnalyticsService,
  ) {}

  async startSync(accountId: string, folders?: string[]): Promise<void> {
    if (this.activeSyncs.has(accountId)) {
      throw new Error('Sync already in progress for this account');
    }

    this.activeSyncs.add(accountId);
    
    try {
      const account = await this.emailAccountService.findOne(accountId, accountId);
      await this.emailAccountService.updateSyncStatus(accountId, true);

      const foldersToSync = folders || account.foldersToSync || ['INBOX'];
      
      for (const folder of foldersToSync) {
        await this.syncFolder(account, folder);
      }

      await this.emailAccountService.updateSyncStatus(accountId, false);
    } catch (error) {
      this.logger.error(`Sync failed for account ${accountId}:`, error);
      await this.emailAccountService.updateSyncStatus(accountId, false);
      await this.updateSyncProgress(accountId, 'INBOX', SyncStatus.ERROR, error.message);
      throw error;
    } finally {
      this.activeSyncs.delete(accountId);
    }
  }

  private async syncFolder(account: any, folder: string): Promise<void> {
    this.logger.log(`Starting sync for folder ${folder} in account ${account.email}`);

    let syncProgress = await this.syncProgressModel.findOne({
      accountId: account._id,
      folder,
    });

    if (!syncProgress) {
      syncProgress = new this.syncProgressModel({
        accountId: account._id,
        folder,
        status: SyncStatus.PENDING,
        processed: 0,
        total: 0,
      });
    }

    syncProgress.status = SyncStatus.SYNCING;
    await syncProgress.save();

    try {
      // Get messages from IMAP
      const messages = await this.imapService.getMessages(account, folder, 1000);
      syncProgress.total = messages.length;
      await syncProgress.save();

      let processed = 0;
      let newMessages = 0;
      let updatedMessages = 0;

      for (const message of messages) {
        try {
          const existingMessage = await this.emailMessageModel.findOne({
            accountId: account._id,
            messageId: message.messageId,
          });

          if (existingMessage) {
            // Update existing message if needed
            await this.emailMessageModel.findByIdAndUpdate(
              existingMessage._id,
              {
                flags: message.flags,
                folder: message.folder,
              }
            );
            updatedMessages++;
          } else {
            // Create new message
            const newMessage = new this.emailMessageModel({
              accountId: account._id,
              ...message,
            });
            await newMessage.save();
            newMessages++;

            // Process for analytics
            await this.analyticsService.processEmail(message);
          }

          processed++;
          
          // Update progress every 10 messages
          if (processed % 10 === 0) {
            syncProgress.processed = processed;
            syncProgress.newMessages = newMessages;
            syncProgress.updatedMessages = updatedMessages;
            await syncProgress.save();
          }
        } catch (messageError) {
          this.logger.error(`Error processing message ${message.messageId}:`, messageError);
        }
      }

      // Final progress update
      syncProgress.processed = processed;
      syncProgress.newMessages = newMessages;
      syncProgress.updatedMessages = updatedMessages;
      syncProgress.status = SyncStatus.COMPLETED;
      syncProgress.lastSyncDate = new Date();
      await syncProgress.save();

      this.logger.log(`Sync completed for folder ${folder}. Processed: ${processed}, New: ${newMessages}, Updated: ${updatedMessages}`);
    } catch (error) {
      syncProgress.status = SyncStatus.ERROR;
      syncProgress.error = error.message;
      await syncProgress.save();
      throw error;
    }
  }

  async pauseSync(accountId: string): Promise<void> {
    await this.updateSyncProgress(accountId, null, SyncStatus.PAUSED);
    this.activeSyncs.delete(accountId);
    await this.emailAccountService.updateSyncStatus(accountId, false);
  }

  async resumeSync(accountId: string): Promise<void> {
    await this.updateSyncProgress(accountId, null, SyncStatus.SYNCING);
    // Restart sync process
    await this.startSync(accountId);
  }

  async getSyncProgress(accountId: string): Promise<SyncProgress[]> {
    return this.syncProgressModel.find({ accountId }).exec();
  }

  private async updateSyncProgress(
    accountId: string,
    folder: string,
    status: SyncStatus,
    error?: string,
  ): Promise<void> {
    const query = folder 
      ? { accountId, folder }
      : { accountId };

    await this.syncProgressModel.updateMany(
      query,
      { status, error, lastSyncDate: new Date() }
    ).exec();
  }

  async getEmailMessages(accountId: string, folder?: string, page = 1, limit = 50) {
    const query: any = { accountId };
    if (folder) {
      query.folder = folder;
    }

    const skip = (page - 1) * limit;
    
    return this.emailMessageModel
      .find(query)
      .sort({ receivedDate: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }
}
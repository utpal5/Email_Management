import { Model } from 'mongoose';
import { SyncProgress } from './schemas/sync-progress.schema';
import { EmailMessage } from './schemas/email-message.schema';
import { EmailAccountService } from '../email-account/email-account.service';
import { ImapService } from '../imap/imap.service';
import { AnalyticsService } from '../analytics/analytics.service';
export declare class SyncService {
    private syncProgressModel;
    private emailMessageModel;
    private emailAccountService;
    private imapService;
    private analyticsService;
    private readonly logger;
    private activeSyncs;
    constructor(syncProgressModel: Model<SyncProgress>, emailMessageModel: Model<EmailMessage>, emailAccountService: EmailAccountService, imapService: ImapService, analyticsService: AnalyticsService);
    startSync(accountId: string, folders?: string[]): Promise<void>;
    private syncFolder;
    pauseSync(accountId: string): Promise<void>;
    resumeSync(accountId: string): Promise<void>;
    getSyncProgress(accountId: string): Promise<SyncProgress[]>;
    private updateSyncProgress;
    getEmailMessages(accountId: string, folder?: string, page?: number, limit?: number): Promise<(import("mongoose").Document<unknown, {}, EmailMessage, {}, {}> & EmailMessage & Required<{
        _id: unknown;
    }> & {
        __v: number;
    })[]>;
}

"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var SyncService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const sync_progress_schema_1 = require("./schemas/sync-progress.schema");
const email_message_schema_1 = require("./schemas/email-message.schema");
const email_account_service_1 = require("../email-account/email-account.service");
const imap_service_1 = require("../imap/imap.service");
const analytics_service_1 = require("../analytics/analytics.service");
let SyncService = SyncService_1 = class SyncService {
    constructor(syncProgressModel, emailMessageModel, emailAccountService, imapService, analyticsService) {
        this.syncProgressModel = syncProgressModel;
        this.emailMessageModel = emailMessageModel;
        this.emailAccountService = emailAccountService;
        this.imapService = imapService;
        this.analyticsService = analyticsService;
        this.logger = new common_1.Logger(SyncService_1.name);
        this.activeSyncs = new Set();
    }
    async startSync(accountId, folders) {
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
        }
        catch (error) {
            this.logger.error(`Sync failed for account ${accountId}:`, error);
            await this.emailAccountService.updateSyncStatus(accountId, false);
            await this.updateSyncProgress(accountId, 'INBOX', sync_progress_schema_1.SyncStatus.ERROR, error.message);
            throw error;
        }
        finally {
            this.activeSyncs.delete(accountId);
        }
    }
    async syncFolder(account, folder) {
        this.logger.log(`Starting sync for folder ${folder} in account ${account.email}`);
        let syncProgress = await this.syncProgressModel.findOne({
            accountId: account._id,
            folder,
        });
        if (!syncProgress) {
            syncProgress = new this.syncProgressModel({
                accountId: account._id,
                folder,
                status: sync_progress_schema_1.SyncStatus.PENDING,
                processed: 0,
                total: 0,
            });
        }
        syncProgress.status = sync_progress_schema_1.SyncStatus.SYNCING;
        await syncProgress.save();
        try {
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
                        await this.emailMessageModel.findByIdAndUpdate(existingMessage._id, {
                            flags: message.flags,
                            folder: message.folder,
                        });
                        updatedMessages++;
                    }
                    else {
                        const newMessage = new this.emailMessageModel({
                            accountId: account._id,
                            ...message,
                        });
                        await newMessage.save();
                        newMessages++;
                        await this.analyticsService.processEmail(message);
                    }
                    processed++;
                    if (processed % 10 === 0) {
                        syncProgress.processed = processed;
                        syncProgress.newMessages = newMessages;
                        syncProgress.updatedMessages = updatedMessages;
                        await syncProgress.save();
                    }
                }
                catch (messageError) {
                    this.logger.error(`Error processing message ${message.messageId}:`, messageError);
                }
            }
            syncProgress.processed = processed;
            syncProgress.newMessages = newMessages;
            syncProgress.updatedMessages = updatedMessages;
            syncProgress.status = sync_progress_schema_1.SyncStatus.COMPLETED;
            syncProgress.lastSyncDate = new Date();
            await syncProgress.save();
            this.logger.log(`Sync completed for folder ${folder}. Processed: ${processed}, New: ${newMessages}, Updated: ${updatedMessages}`);
        }
        catch (error) {
            syncProgress.status = sync_progress_schema_1.SyncStatus.ERROR;
            syncProgress.error = error.message;
            await syncProgress.save();
            throw error;
        }
    }
    async pauseSync(accountId) {
        await this.updateSyncProgress(accountId, null, sync_progress_schema_1.SyncStatus.PAUSED);
        this.activeSyncs.delete(accountId);
        await this.emailAccountService.updateSyncStatus(accountId, false);
    }
    async resumeSync(accountId) {
        await this.updateSyncProgress(accountId, null, sync_progress_schema_1.SyncStatus.SYNCING);
        await this.startSync(accountId);
    }
    async getSyncProgress(accountId) {
        return this.syncProgressModel.find({ accountId }).exec();
    }
    async updateSyncProgress(accountId, folder, status, error) {
        const query = folder
            ? { accountId, folder }
            : { accountId };
        await this.syncProgressModel.updateMany(query, { status, error, lastSyncDate: new Date() }).exec();
    }
    async getEmailMessages(accountId, folder, page = 1, limit = 50) {
        const query = { accountId };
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
};
exports.SyncService = SyncService;
exports.SyncService = SyncService = SyncService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(sync_progress_schema_1.SyncProgress.name)),
    __param(1, (0, mongoose_1.InjectModel)(email_message_schema_1.EmailMessage.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        email_account_service_1.EmailAccountService,
        imap_service_1.ImapService,
        analytics_service_1.AnalyticsService])
], SyncService);
//# sourceMappingURL=sync.service.js.map
import { SyncService } from './sync.service';
export declare class SyncController {
    private readonly syncService;
    constructor(syncService: SyncService);
    startSync(accountId: string, folders?: string[]): Promise<{
        message: string;
    }>;
    pauseSync(accountId: string): Promise<{
        message: string;
    }>;
    resumeSync(accountId: string): Promise<{
        message: string;
    }>;
    getSyncProgress(accountId: string): Promise<import("./schemas/sync-progress.schema").SyncProgress[]>;
    getMessages(accountId: string, folder?: string, page?: number, limit?: number): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/email-message.schema").EmailMessage, {}, {}> & import("./schemas/email-message.schema").EmailMessage & Required<{
        _id: unknown;
    }> & {
        __v: number;
    })[]>;
}

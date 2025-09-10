import { Document, Types } from 'mongoose';
export declare enum SyncStatus {
    PENDING = "pending",
    SYNCING = "syncing",
    PAUSED = "paused",
    COMPLETED = "completed",
    ERROR = "error"
}
export declare class SyncProgress extends Document {
    accountId: Types.ObjectId;
    folder: string;
    processed: number;
    total: number;
    status: SyncStatus;
    lastSyncDate: Date;
    error: string;
    newMessages: number;
    updatedMessages: number;
}
export declare const SyncProgressSchema: import("mongoose").Schema<SyncProgress, import("mongoose").Model<SyncProgress, any, any, any, Document<unknown, any, SyncProgress, any, {}> & SyncProgress & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, SyncProgress, Document<unknown, {}, import("mongoose").FlatRecord<SyncProgress>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<SyncProgress> & Required<{
    _id: unknown;
}> & {
    __v: number;
}>;

export interface EmailMessage {
    uid: number;
    messageId: string;
    subject: string;
    from: EmailAddress[];
    to: EmailAddress[];
    cc?: EmailAddress[];
    bcc?: EmailAddress[];
    date: Date;
    receivedDate: Date;
    flags: string[];
    headers: {
        [key: string]: any;
    };
    body: {
        text?: string;
        html?: string;
    };
    attachments?: Attachment[];
    folder: string;
    size: number;
}
export interface EmailAddress {
    name?: string;
    address: string;
}
export interface Attachment {
    filename: string;
    contentType: string;
    size: number;
    contentId?: string;
}
export interface FolderInfo {
    name: string;
    fullName: string;
    delimiter: string;
    flags: string[];
    children?: FolderInfo[];
}
export interface SyncProgress {
    accountId: string;
    folder: string;
    processed: number;
    total: number;
    status: 'syncing' | 'paused' | 'completed' | 'error';
    lastSyncDate?: Date;
    error?: string;
}

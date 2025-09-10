import { Document, Types } from 'mongoose';
export declare class EmailMessage extends Document {
    accountId: Types.ObjectId;
    messageId: string;
    uid: number;
    subject: string;
    from: {
        name?: string;
        address: string;
    }[];
    to: {
        name?: string;
        address: string;
    }[];
    cc: {
        name?: string;
        address: string;
    }[];
    bcc: {
        name?: string;
        address: string;
    }[];
    date: Date;
    receivedDate: Date;
    flags: string[];
    headers: any;
    body: {
        text?: string;
        html?: string;
    };
    attachments: {
        filename: string;
        contentType: string;
        size: number;
        contentId?: string;
    }[];
    folder: string;
    size: number;
    processed: boolean;
}
export declare const EmailMessageSchema: import("mongoose").Schema<EmailMessage, import("mongoose").Model<EmailMessage, any, any, any, Document<unknown, any, EmailMessage, any, {}> & EmailMessage & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, EmailMessage, Document<unknown, {}, import("mongoose").FlatRecord<EmailMessage>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<EmailMessage> & Required<{
    _id: unknown;
}> & {
    __v: number;
}>;

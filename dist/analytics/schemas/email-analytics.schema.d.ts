import { Document } from 'mongoose';
export declare class EmailAnalytics extends Document {
    messageId: string;
    sender: string;
    senderDomain: string;
    sendingESP: string;
    timeDelta: number;
    receivedAt: Date;
    sentAt: Date;
    mailServer: string;
    isOpenRelay: boolean;
    supportsTLS: boolean;
    hasValidCertificate: boolean;
    spfRecord: string;
    dkimValid: boolean;
    dmarcPolicy: string;
    additionalHeaders: any;
}
export declare const EmailAnalyticsSchema: import("mongoose").Schema<EmailAnalytics, import("mongoose").Model<EmailAnalytics, any, any, any, Document<unknown, any, EmailAnalytics, any, {}> & EmailAnalytics & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, EmailAnalytics, Document<unknown, {}, import("mongoose").FlatRecord<EmailAnalytics>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<EmailAnalytics> & Required<{
    _id: unknown;
}> & {
    __v: number;
}>;

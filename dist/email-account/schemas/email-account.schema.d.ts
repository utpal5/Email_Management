import { Document, Types } from 'mongoose';
export declare enum AuthType {
    PLAIN = "plain",
    LOGIN = "login",
    OAUTH2 = "oauth2"
}
export declare class EmailAccount extends Document {
    userId: Types.ObjectId;
    email: string;
    imapHost: string;
    imapPort: number;
    imapSecure: boolean;
    authType: AuthType;
    username: string;
    password: string;
    oauthToken: string;
    oauthRefreshToken: string;
    isActive: boolean;
    lastSync: Date;
    defaultFolder: string;
    foldersToSync: string[];
    syncInProgress: boolean;
    displayName: string;
}
export declare const EmailAccountSchema: import("mongoose").Schema<EmailAccount, import("mongoose").Model<EmailAccount, any, any, any, Document<unknown, any, EmailAccount, any, {}> & EmailAccount & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, EmailAccount, Document<unknown, {}, import("mongoose").FlatRecord<EmailAccount>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<EmailAccount> & Required<{
    _id: unknown;
}> & {
    __v: number;
}>;

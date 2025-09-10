import { AuthType } from '../schemas/email-account.schema';
export declare class CreateEmailAccountDto {
    email: string;
    imapHost: string;
    imapPort: number;
    imapSecure?: boolean;
    authType: AuthType;
    username?: string;
    password?: string;
    oauthToken?: string;
    oauthRefreshToken?: string;
    displayName?: string;
    foldersToSync?: string[];
}
export declare class UpdateEmailAccountDto {
    displayName?: string;
    foldersToSync?: string[];
    isActive?: boolean;
}

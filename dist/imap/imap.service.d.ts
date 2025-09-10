import { ConnectionPoolService } from './connection-pool.service';
import { EmailAccount } from '../email-account/schemas/email-account.schema';
import { EmailMessage, FolderInfo } from '../common/interfaces/email.interface';
export declare class ImapService {
    private connectionPool;
    private readonly logger;
    constructor(connectionPool: ConnectionPoolService);
    getFolders(account: EmailAccount): Promise<FolderInfo[]>;
    private parseBoxes;
    getMessages(account: EmailAccount, folder?: string, limit?: number): Promise<EmailMessage[]>;
    private parseAddresses;
    private parseAttachments;
    testConnection(account: EmailAccount): Promise<boolean>;
}

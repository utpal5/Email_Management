import * as Imap from 'imap';
import { EmailAccount } from '../email-account/schemas/email-account.schema';
export interface ConnectionConfig {
    host: string;
    port: number;
    tls: boolean;
    user: string;
    password: string;
    authTimeout: number;
    connTimeout: number;
    keepalive: boolean;
}
export declare class ConnectionPoolService {
    private readonly logger;
    private connections;
    private connectionCount;
    getConnection(account: EmailAccount): Promise<Imap>;
    private createConnection;
    releaseConnection(accountId: string): void;
    private incrementCount;
    closeAllConnections(): Promise<void>;
}

import { Injectable, Logger } from '@nestjs/common';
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

@Injectable()
export class ConnectionPoolService {
  private readonly logger = new Logger(ConnectionPoolService.name);
  private connections: Map<string, Imap> = new Map();
  private connectionCount: Map<string, number> = new Map();

  async getConnection(account: EmailAccount): Promise<Imap> {
    const key = `${account._id}`;
    
    if (this.connections.has(key)) {
      const conn = this.connections.get(key);
      if (conn.state === 'authenticated') {
        this.incrementCount(key);
        return conn;
      } else {
        this.connections.delete(key);
      }
    }

    return this.createConnection(account);
  }

  private async createConnection(account: EmailAccount): Promise<Imap> {
    const key = `${account._id}`;
    
    const config: ConnectionConfig = {
      host: account.imapHost,
      port: account.imapPort,
      tls: account.imapSecure,
      user: account.username || account.email,
      password: account.password,
      authTimeout: 10000,
      connTimeout: 10000,
      keepalive: true,
    };

    const imap = new Imap(config);
    
    return new Promise((resolve, reject) => {
      imap.once('ready', () => {
        this.logger.log(`Connected to IMAP server: ${account.email}`);
        this.connections.set(key, imap);
        this.incrementCount(key);
        resolve(imap);
      });

      imap.once('error', (err) => {
        this.logger.error(`IMAP connection error for ${account.email}:`, err);
        this.connections.delete(key);
        reject(err);
      });

      imap.once('end', () => {
        this.logger.log(`IMAP connection ended for ${account.email}`);
        this.connections.delete(key);
        this.connectionCount.delete(key);
      });

      imap.connect();
    });
  }

  releaseConnection(accountId: string) {
    const key = accountId;
    const count = this.connectionCount.get(key) || 0;
    
    if (count <= 1) {
      const conn = this.connections.get(key);
      if (conn && conn.state === 'authenticated') {
        setTimeout(() => {
          if ((this.connectionCount.get(key) || 0) === 0) {
            conn.end();
          }
        }, 30000); // Keep alive for 30 seconds
      }
      this.connectionCount.set(key, 0);
    } else {
      this.connectionCount.set(key, count - 1);
    }
  }

  private incrementCount(key: string) {
    const count = this.connectionCount.get(key) || 0;
    this.connectionCount.set(key, count + 1);
  }

  async closeAllConnections() {
    for (const [key, connection] of this.connections) {
      connection.end();
    }
    this.connections.clear();
    this.connectionCount.clear();
  }
}
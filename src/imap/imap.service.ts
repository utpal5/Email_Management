import { Injectable, Logger } from '@nestjs/common';
import * as Imap from 'imap';
import { simpleParser } from 'mailparser';
import { ConnectionPoolService } from './connection-pool.service';
import { EmailAccount } from '../email-account/schemas/email-account.schema';
import { EmailMessage, FolderInfo } from '../common/interfaces/email.interface';

@Injectable()
export class ImapService {
  private readonly logger = new Logger(ImapService.name);

  constructor(private connectionPool: ConnectionPoolService) {}

  async getFolders(account: EmailAccount): Promise<FolderInfo[]> {
    const imap = await this.connectionPool.getConnection(account);

    return new Promise((resolve, reject) => {
      imap.getBoxes((err, boxes) => {
        if (err) {
          this.logger.error('Error getting folders:', err);
          reject(err);
          return;
        }

        const folders = this.parseBoxes(boxes);
        resolve(folders);
      });
    });
  }

  private parseBoxes(boxes: Imap.MailBoxes, prefix = ''): FolderInfo[] {
    const result: FolderInfo[] = [];

    for (const [name, box] of Object.entries(boxes)) {
      const fullName = prefix ? `${prefix}${box.delimiter}${name}` : name;
      
      const folder: FolderInfo = {
        name,
        fullName,
        delimiter: box.delimiter || '/',
        flags: box.attribs || [],
      };

      if (box.children && Object.keys(box.children).length > 0) {
        folder.children = this.parseBoxes(box.children, fullName);
      }

      result.push(folder);
    }

    return result;
  }

  async getMessages(account: EmailAccount, folder: string = 'INBOX', limit: number = 50): Promise<EmailMessage[]> {
    const imap = await this.connectionPool.getConnection(account);

    return new Promise((resolve, reject) => {
      imap.openBox(folder, true, (err, box) => {
        if (err) {
          this.logger.error(`Error opening folder ${folder}:`, err);
          reject(err);
          return;
        }

        if (box.messages.total === 0) {
          resolve([]);
          return;
        }

        const messages: EmailMessage[] = [];
        const start = Math.max(1, box.messages.total - limit + 1);
        const end = box.messages.total;

        const fetch = imap.seq.fetch(`${start}:${end}`, {
          bodies: '',
          struct: true,
          envelope: true,
        });

        fetch.on('message', (msg, seqno) => {
          let buffer = '';
          let attributes: any;

          msg.on('body', (stream) => {
            stream.on('data', (chunk) => {
              buffer += chunk.toString('utf8');
            });
          });

          msg.once('attributes', (attrs) => {
            attributes = attrs;
          });

          msg.once('end', async () => {
            try {
              const parsed = await simpleParser(buffer);
              const emailMessage: EmailMessage = {
                uid: attributes.uid,
                messageId: parsed.messageId || `${seqno}-${Date.now()}`,
                subject: parsed.subject || 'No Subject',
                from: this.parseAddresses(parsed.from),
                to: this.parseAddresses(parsed.to),
                cc: this.parseAddresses(parsed.cc),
                bcc: this.parseAddresses(parsed.bcc),
                date: parsed.date || new Date(),
                receivedDate: attributes.date || new Date(),
                flags: attributes.flags || [],
                headers: parsed.headers || {},
                body: {
                  text: parsed.text,
                  html: parsed.html,
                },
                attachments: this.parseAttachments(parsed.attachments),
                folder,
                size: attributes.size || 0,
              };

              messages.push(emailMessage);
            } catch (parseError) {
              this.logger.error('Error parsing message:', parseError);
            }
          });
        });

        fetch.once('error', (err) => {
          this.logger.error('Fetch error:', err);
          reject(err);
        });

        fetch.once('end', () => {
          resolve(messages);
        });
      });
    });
  }

  private parseAddresses(addresses: any): any[] {
    if (!addresses) return [];
    
    if (Array.isArray(addresses)) {
      return addresses.map(addr => ({
        name: addr.name,
        address: addr.address,
      }));
    }

    return [{
      name: addresses.name,
      address: addresses.address,
    }];
  }

  private parseAttachments(attachments: any[]): any[] {
    if (!attachments) return [];

    return attachments.map(att => ({
      filename: att.filename,
      contentType: att.contentType,
      size: att.size || 0,
      contentId: att.contentId,
    }));
  }

  async testConnection(account: EmailAccount): Promise<boolean> {
    try {
      const imap = await this.connectionPool.getConnection(account);
      return imap.state === 'authenticated';
    } catch (error) {
      this.logger.error('Connection test failed:', error);
      return false;
    }
  }
}
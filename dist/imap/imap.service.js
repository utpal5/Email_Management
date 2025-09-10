"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ImapService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImapService = void 0;
const common_1 = require("@nestjs/common");
const mailparser_1 = require("mailparser");
const connection_pool_service_1 = require("./connection-pool.service");
let ImapService = ImapService_1 = class ImapService {
    constructor(connectionPool) {
        this.connectionPool = connectionPool;
        this.logger = new common_1.Logger(ImapService_1.name);
    }
    async getFolders(account) {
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
    parseBoxes(boxes, prefix = '') {
        const result = [];
        for (const [name, box] of Object.entries(boxes)) {
            const fullName = prefix ? `${prefix}${box.delimiter}${name}` : name;
            const folder = {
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
    async getMessages(account, folder = 'INBOX', limit = 50) {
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
                const messages = [];
                const start = Math.max(1, box.messages.total - limit + 1);
                const end = box.messages.total;
                const fetch = imap.seq.fetch(`${start}:${end}`, {
                    bodies: '',
                    struct: true,
                    envelope: true,
                });
                fetch.on('message', (msg, seqno) => {
                    let buffer = '';
                    let attributes;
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
                            const parsed = await (0, mailparser_1.simpleParser)(buffer);
                            const emailMessage = {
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
                        }
                        catch (parseError) {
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
    parseAddresses(addresses) {
        if (!addresses)
            return [];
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
    parseAttachments(attachments) {
        if (!attachments)
            return [];
        return attachments.map(att => ({
            filename: att.filename,
            contentType: att.contentType,
            size: att.size || 0,
            contentId: att.contentId,
        }));
    }
    async testConnection(account) {
        try {
            const imap = await this.connectionPool.getConnection(account);
            return imap.state === 'authenticated';
        }
        catch (error) {
            this.logger.error('Connection test failed:', error);
            return false;
        }
    }
};
exports.ImapService = ImapService;
exports.ImapService = ImapService = ImapService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [connection_pool_service_1.ConnectionPoolService])
], ImapService);
//# sourceMappingURL=imap.service.js.map
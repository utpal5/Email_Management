"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ConnectionPoolService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConnectionPoolService = void 0;
const common_1 = require("@nestjs/common");
const Imap = require("imap");
let ConnectionPoolService = ConnectionPoolService_1 = class ConnectionPoolService {
    constructor() {
        this.logger = new common_1.Logger(ConnectionPoolService_1.name);
        this.connections = new Map();
        this.connectionCount = new Map();
    }
    async getConnection(account) {
        const key = `${account._id}`;
        if (this.connections.has(key)) {
            const conn = this.connections.get(key);
            if (conn.state === 'authenticated') {
                this.incrementCount(key);
                return conn;
            }
            else {
                this.connections.delete(key);
            }
        }
        return this.createConnection(account);
    }
    async createConnection(account) {
        const key = `${account._id}`;
        const config = {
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
    releaseConnection(accountId) {
        const key = accountId;
        const count = this.connectionCount.get(key) || 0;
        if (count <= 1) {
            const conn = this.connections.get(key);
            if (conn && conn.state === 'authenticated') {
                setTimeout(() => {
                    if ((this.connectionCount.get(key) || 0) === 0) {
                        conn.end();
                    }
                }, 30000);
            }
            this.connectionCount.set(key, 0);
        }
        else {
            this.connectionCount.set(key, count - 1);
        }
    }
    incrementCount(key) {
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
};
exports.ConnectionPoolService = ConnectionPoolService;
exports.ConnectionPoolService = ConnectionPoolService = ConnectionPoolService_1 = __decorate([
    (0, common_1.Injectable)()
], ConnectionPoolService);
//# sourceMappingURL=connection-pool.service.js.map
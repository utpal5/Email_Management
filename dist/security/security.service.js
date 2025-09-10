"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var SecurityService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityService = void 0;
const common_1 = require("@nestjs/common");
const util_1 = require("util");
const dns = require("dns");
const net = require("net");
const tls = require("tls");
const resolveTxt = (0, util_1.promisify)(dns.resolveTxt);
const resolveMx = (0, util_1.promisify)(dns.resolveMx);
let SecurityService = SecurityService_1 = class SecurityService {
    constructor() {
        this.logger = new common_1.Logger(SecurityService_1.name);
    }
    async checkMailServerSecurity(mailServer, domain) {
        const result = {
            mailServer,
            isOpenRelay: false,
            supportsTLS: false,
            hasValidCertificate: false,
        };
        try {
            result.supportsTLS = await this.checkTLSSupport(mailServer);
            if (result.supportsTLS) {
                result.hasValidCertificate = await this.checkCertificateValidity(mailServer);
            }
            result.isOpenRelay = await this.checkOpenRelay(mailServer);
            result.spfRecord = await this.getSPFRecord(domain);
            result.dkimValid = await this.checkDKIM(domain);
            result.dmarcPolicy = await this.getDMARCPolicy(domain);
        }
        catch (error) {
            this.logger.error(`Error checking security for ${mailServer}:`, error);
        }
        return result;
    }
    async checkTLSSupport(hostname, port = 25) {
        return new Promise((resolve) => {
            const socket = new net.Socket();
            socket.setTimeout(5000);
            socket.connect(port, hostname, () => {
                socket.write('EHLO test.com\r\n');
            });
            socket.on('data', (data) => {
                const response = data.toString();
                const supportsTLS = response.includes('STARTTLS');
                socket.destroy();
                resolve(supportsTLS);
            });
            socket.on('error', () => {
                resolve(false);
            });
            socket.on('timeout', () => {
                socket.destroy();
                resolve(false);
            });
        });
    }
    async checkCertificateValidity(hostname, port = 465) {
        return new Promise((resolve) => {
            const options = {
                host: hostname,
                port: port,
                servername: hostname,
                rejectUnauthorized: false,
            };
            const socket = tls.connect(options, () => {
                const cert = socket.getPeerCertificate();
                const now = new Date();
                const notBefore = new Date(cert.valid_from);
                const notAfter = new Date(cert.valid_to);
                const isValid = now >= notBefore && now <= notAfter && cert.issuer.CN !== cert.subject.CN;
                socket.destroy();
                resolve(isValid);
            });
            socket.on('error', () => {
                resolve(false);
            });
            socket.setTimeout(5000, () => {
                socket.destroy();
                resolve(false);
            });
        });
    }
    async checkOpenRelay(hostname, port = 25) {
        return new Promise((resolve) => {
            const socket = new net.Socket();
            let step = 0;
            socket.setTimeout(10000);
            socket.connect(port, hostname, () => {
            });
            socket.on('data', (data) => {
                const response = data.toString();
                switch (step) {
                    case 0:
                        if (response.startsWith('220')) {
                            socket.write('HELO test.com\r\n');
                            step++;
                        }
                        else {
                            socket.destroy();
                            resolve(false);
                        }
                        break;
                    case 1:
                        if (response.startsWith('250')) {
                            socket.write('MAIL FROM:<test@external.com>\r\n');
                            step++;
                        }
                        else {
                            socket.destroy();
                            resolve(false);
                        }
                        break;
                    case 2:
                        if (response.startsWith('250')) {
                            socket.write('RCPT TO:<victim@victim.com>\r\n');
                            step++;
                        }
                        else {
                            socket.destroy();
                            resolve(false);
                        }
                        break;
                    case 3:
                        const isOpenRelay = response.startsWith('250');
                        socket.write('QUIT\r\n');
                        socket.destroy();
                        resolve(isOpenRelay);
                        break;
                }
            });
            socket.on('error', () => {
                resolve(false);
            });
            socket.on('timeout', () => {
                socket.destroy();
                resolve(false);
            });
        });
    }
    async getSPFRecord(domain) {
        try {
            const records = await resolveTxt(domain);
            const spfRecord = records.find(record => record.some(txt => txt.startsWith('v=spf1')));
            return spfRecord ? spfRecord.join('') : null;
        }
        catch (error) {
            return null;
        }
    }
    async checkDKIM(domain) {
        try {
            const selectors = ['default', 'google', 'k1', 's1', 's2', 'dkim'];
            for (const selector of selectors) {
                try {
                    const dkimDomain = `${selector}._domainkey.${domain}`;
                    const records = await resolveTxt(dkimDomain);
                    if (records && records.length > 0) {
                        return true;
                    }
                }
                catch (error) {
                }
            }
            return false;
        }
        catch (error) {
            return false;
        }
    }
    async getDMARCPolicy(domain) {
        try {
            const records = await resolveTxt(`_dmarc.${domain}`);
            const dmarcRecord = records.find(record => record.some(txt => txt.startsWith('v=DMARC1')));
            if (dmarcRecord) {
                const policy = dmarcRecord.join('').match(/p=([^;]+)/);
                return policy ? policy[1] : null;
            }
            return null;
        }
        catch (error) {
            return null;
        }
    }
};
exports.SecurityService = SecurityService;
exports.SecurityService = SecurityService = SecurityService_1 = __decorate([
    (0, common_1.Injectable)()
], SecurityService);
//# sourceMappingURL=security.service.js.map
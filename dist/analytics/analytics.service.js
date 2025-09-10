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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AnalyticsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const email_analytics_schema_1 = require("./schemas/email-analytics.schema");
const security_service_1 = require("../security/security.service");
let AnalyticsService = AnalyticsService_1 = class AnalyticsService {
    constructor(emailAnalyticsModel, securityService) {
        this.emailAnalyticsModel = emailAnalyticsModel;
        this.securityService = securityService;
        this.logger = new common_1.Logger(AnalyticsService_1.name);
    }
    async processEmail(message) {
        try {
            const existing = await this.emailAnalyticsModel.findOne({
                messageId: message.messageId,
            });
            if (existing) {
                return;
            }
            const sender = message.from[0]?.address || 'unknown';
            const senderDomain = this.extractDomain(sender);
            const timeDelta = message.receivedDate.getTime() - message.date.getTime();
            const sendingESP = this.determineSendingESP(message);
            const mailServer = this.extractMailServer(message.headers);
            const securityInfo = await this.securityService.checkMailServerSecurity(mailServer, senderDomain);
            const analytics = new this.emailAnalyticsModel({
                messageId: message.messageId,
                sender,
                senderDomain,
                sendingESP,
                timeDelta,
                receivedAt: message.receivedDate,
                sentAt: message.date,
                mailServer,
                isOpenRelay: securityInfo.isOpenRelay,
                supportsTLS: securityInfo.supportsTLS,
                hasValidCertificate: securityInfo.hasValidCertificate,
                spfRecord: securityInfo.spfRecord,
                dkimValid: securityInfo.dkimValid,
                dmarcPolicy: securityInfo.dmarcPolicy,
                additionalHeaders: {
                    'message-id': message.headers['message-id'],
                    'x-mailer': message.headers['x-mailer'],
                    'return-path': message.headers['return-path'],
                },
            });
            await analytics.save();
            this.logger.log(`Processed analytics for message: ${message.messageId}`);
        }
        catch (error) {
            this.logger.error(`Error processing email analytics for ${message.messageId}:`, error);
        }
    }
    extractDomain(email) {
        const parts = email.split('@');
        return parts.length > 1 ? parts[1].toLowerCase() : 'unknown';
    }
    determineSendingESP(message) {
        const headers = message.headers;
        if (headers['x-sg-eid'] || headers['x-sendgrid-msg-id'])
            return 'SendGrid';
        if (headers['x-mailgun-sid'] || headers['x-mailgun-variables'])
            return 'Mailgun';
        if (headers['x-ses-message-id'] || headers['x-amzn-ses-message-id'])
            return 'Amazon SES';
        if (headers['x-mandrill-user'] || headers['x-mc-user'])
            return 'Mandrill';
        if (headers['x-postmark-id'] || headers['x-pm-message-id'])
            return 'Postmark';
        if (headers['x-mailer-recptid'] || headers['list-unsubscribe-post'])
            return 'Mailchimp';
        const returnPath = headers['return-path'] || '';
        const messageId = headers['message-id'] || '';
        if (returnPath.includes('sendgrid') || messageId.includes('sendgrid'))
            return 'SendGrid';
        if (returnPath.includes('mailgun') || messageId.includes('mailgun'))
            return 'Mailgun';
        if (returnPath.includes('amazonses') || messageId.includes('amazonses'))
            return 'Amazon SES';
        if (returnPath.includes('postmark') || messageId.includes('postmark'))
            return 'Postmark';
        return 'Unknown';
    }
    extractMailServer(headers) {
        const received = headers.received;
        if (received && received.length > 0) {
            const lastReceived = received[received.length - 1];
            const match = lastReceived.match(/from\s+([^\s]+)/);
            if (match) {
                return match[1];
            }
        }
        const messageId = headers['message-id'];
        if (messageId) {
            const match = messageId.match(/@([^>]+)/);
            if (match) {
                return match[1];
            }
        }
        return 'unknown';
    }
    async getDomainAnalytics(domain, startDate, endDate) {
        const match = {};
        if (domain)
            match.senderDomain = domain;
        if (startDate || endDate) {
            match.createdAt = {};
            if (startDate)
                match.createdAt.$gte = startDate;
            if (endDate)
                match.createdAt.$lte = endDate;
        }
        return this.emailAnalyticsModel.aggregate([
            { $match: match },
            {
                $group: {
                    _id: '$senderDomain',
                    count: { $sum: 1 },
                    avgTimeDelta: { $avg: '$timeDelta' },
                    espBreakdown: {
                        $push: {
                            esp: '$sendingESP',
                            tlsSupport: '$supportsTLS',
                            openRelay: '$isOpenRelay',
                        }
                    },
                }
            },
            { $sort: { count: -1 } },
        ]);
    }
    async getESPAnalytics(startDate, endDate) {
        const match = {};
        if (startDate || endDate) {
            match.createdAt = {};
            if (startDate)
                match.createdAt.$gte = startDate;
            if (endDate)
                match.createdAt.$lte = endDate;
        }
        return this.emailAnalyticsModel.aggregate([
            { $match: match },
            {
                $group: {
                    _id: '$sendingESP',
                    count: { $sum: 1 },
                    avgTimeDelta: { $avg: '$timeDelta' },
                    tlsSupport: { $avg: { $cond: ['$supportsTLS', 1, 0] } },
                    openRelayCount: { $sum: { $cond: ['$isOpenRelay', 1, 0] } },
                }
            },
            { $sort: { count: -1 } },
        ]);
    }
    async getSecurityOverview(startDate, endDate) {
        const match = {};
        if (startDate || endDate) {
            match.createdAt = {};
            if (startDate)
                match.createdAt.$gte = startDate;
            if (endDate)
                match.createdAt.$lte = endDate;
        }
        const stats = await this.emailAnalyticsModel.aggregate([
            { $match: match },
            {
                $group: {
                    _id: null,
                    totalEmails: { $sum: 1 },
                    tlsSupported: { $sum: { $cond: ['$supportsTLS', 1, 0] } },
                    openRelays: { $sum: { $cond: ['$isOpenRelay', 1, 0] } },
                    validCertificates: { $sum: { $cond: ['$hasValidCertificate', 1, 0] } },
                    dkimValid: { $sum: { $cond: ['$dkimValid', 1, 0] } },
                }
            },
        ]);
        return stats[0] || {
            totalEmails: 0,
            tlsSupported: 0,
            openRelays: 0,
            validCertificates: 0,
            dkimValid: 0,
        };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = AnalyticsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(email_analytics_schema_1.EmailAnalytics.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        security_service_1.SecurityService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map
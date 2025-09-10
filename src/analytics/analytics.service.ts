import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EmailAnalytics } from './schemas/email-analytics.schema';
import { SecurityService } from '../security/security.service';
import { EmailMessage } from '../common/interfaces/email.interface';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    @InjectModel(EmailAnalytics.name) private emailAnalyticsModel: Model<EmailAnalytics>,
    private securityService: SecurityService,
  ) {}

  async processEmail(message: EmailMessage): Promise<void> {
    try {
      // Check if already processed
      const existing = await this.emailAnalyticsModel.findOne({
        messageId: message.messageId,
      });

      if (existing) {
        return; // Already processed
      }

      const sender = message.from[0]?.address || 'unknown';
      const senderDomain = this.extractDomain(sender);
      const timeDelta = message.receivedDate.getTime() - message.date.getTime();
      
      // Determine sending ESP
      const sendingESP = this.determineSendingESP(message);
      
      // Get mail server from headers
      const mailServer = this.extractMailServer(message.headers);
      
      // Perform security checks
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
    } catch (error) {
      this.logger.error(`Error processing email analytics for ${message.messageId}:`, error);
    }
  }

  private extractDomain(email: string): string {
    const parts = email.split('@');
    return parts.length > 1 ? parts[1].toLowerCase() : 'unknown';
  }

  private determineSendingESP(message: EmailMessage): string {
    const headers = message.headers;
    
    // Check common ESP headers
    if (headers['x-sg-eid'] || headers['x-sendgrid-msg-id']) return 'SendGrid';
    if (headers['x-mailgun-sid'] || headers['x-mailgun-variables']) return 'Mailgun';
    if (headers['x-ses-message-id'] || headers['x-amzn-ses-message-id']) return 'Amazon SES';
    if (headers['x-mandrill-user'] || headers['x-mc-user']) return 'Mandrill';
    if (headers['x-postmark-id'] || headers['x-pm-message-id']) return 'Postmark';
    if (headers['x-mailer-recptid'] || headers['list-unsubscribe-post']) return 'Mailchimp';
    
    // Check Return-Path or Message-ID for ESP indicators
    const returnPath = headers['return-path'] || '';
    const messageId = headers['message-id'] || '';
    
    if (returnPath.includes('sendgrid') || messageId.includes('sendgrid')) return 'SendGrid';
    if (returnPath.includes('mailgun') || messageId.includes('mailgun')) return 'Mailgun';
    if (returnPath.includes('amazonses') || messageId.includes('amazonses')) return 'Amazon SES';
    if (returnPath.includes('postmark') || messageId.includes('postmark')) return 'Postmark';
    
    return 'Unknown';
  }

  private extractMailServer(headers: any): string {
    // Try to get the originating mail server from Received headers
    const received = headers.received;
    if (received && received.length > 0) {
      const lastReceived = received[received.length - 1];
      const match = lastReceived.match(/from\s+([^\s]+)/);
      if (match) {
        return match[1];
      }
    }
    
    // Fallback to Message-ID domain
    const messageId = headers['message-id'];
    if (messageId) {
      const match = messageId.match(/@([^>]+)/);
      if (match) {
        return match[1];
      }
    }
    
    return 'unknown';
  }

  async getDomainAnalytics(domain?: string, startDate?: Date, endDate?: Date) {
    const match: any = {};
    if (domain) match.senderDomain = domain;
    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) match.createdAt.$gte = startDate;
      if (endDate) match.createdAt.$lte = endDate;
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

  async getESPAnalytics(startDate?: Date, endDate?: Date) {
    const match: any = {};
    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) match.createdAt.$gte = startDate;
      if (endDate) match.createdAt.$lte = endDate;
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

  async getSecurityOverview(startDate?: Date, endDate?: Date) {
    const match: any = {};
    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) match.createdAt.$gte = startDate;
      if (endDate) match.createdAt.$lte = endDate;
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
}
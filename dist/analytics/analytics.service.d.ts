import { Model } from 'mongoose';
import { EmailAnalytics } from './schemas/email-analytics.schema';
import { SecurityService } from '../security/security.service';
import { EmailMessage } from '../common/interfaces/email.interface';
export declare class AnalyticsService {
    private emailAnalyticsModel;
    private securityService;
    private readonly logger;
    constructor(emailAnalyticsModel: Model<EmailAnalytics>, securityService: SecurityService);
    processEmail(message: EmailMessage): Promise<void>;
    private extractDomain;
    private determineSendingESP;
    private extractMailServer;
    getDomainAnalytics(domain?: string, startDate?: Date, endDate?: Date): Promise<any[]>;
    getESPAnalytics(startDate?: Date, endDate?: Date): Promise<any[]>;
    getSecurityOverview(startDate?: Date, endDate?: Date): Promise<any>;
}

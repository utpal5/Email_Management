import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDomainAnalytics(domain?: string, startDate?: string, endDate?: string): Promise<any[]>;
    getESPAnalytics(startDate?: string, endDate?: string): Promise<any[]>;
    getSecurityOverview(startDate?: string, endDate?: string): Promise<any>;
}

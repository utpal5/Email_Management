import { ServerSecurityInfo } from '../common/interfaces/analytics.interface';
export declare class SecurityService {
    private readonly logger;
    checkMailServerSecurity(mailServer: string, domain: string): Promise<ServerSecurityInfo>;
    private checkTLSSupport;
    private checkCertificateValidity;
    private checkOpenRelay;
    private getSPFRecord;
    private checkDKIM;
    private getDMARCPolicy;
}

import { Injectable, Logger } from '@nestjs/common';
import { promisify } from 'util';
import * as dns from 'dns';
import * as net from 'net';
import * as tls from 'tls';
import { ServerSecurityInfo } from '../common/interfaces/analytics.interface';

const resolveTxt = promisify(dns.resolveTxt);
const resolveMx = promisify(dns.resolveMx);

@Injectable()
export class SecurityService {
  private readonly logger = new Logger(SecurityService.name);

  async checkMailServerSecurity(mailServer: string, domain: string): Promise<ServerSecurityInfo> {
    const result: ServerSecurityInfo = {
      mailServer,
      isOpenRelay: false,
      supportsTLS: false,
      hasValidCertificate: false,
    };

    try {
      // Check if server supports TLS
      result.supportsTLS = await this.checkTLSSupport(mailServer);
      
      // Check certificate validity if TLS is supported
      if (result.supportsTLS) {
        result.hasValidCertificate = await this.checkCertificateValidity(mailServer);
      }
      
      // Check for open relay (simplified check)
      result.isOpenRelay = await this.checkOpenRelay(mailServer);
      
      // Check SPF record
      result.spfRecord = await this.getSPFRecord(domain);
      
      // Check DKIM (simplified - just check if keys exist)
      result.dkimValid = await this.checkDKIM(domain);
      
      // Check DMARC policy
      result.dmarcPolicy = await this.getDMARCPolicy(domain);
      
    } catch (error) {
      this.logger.error(`Error checking security for ${mailServer}:`, error);
    }

    return result;
  }

  private async checkTLSSupport(hostname: string, port: number = 25): Promise<boolean> {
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

  private async checkCertificateValidity(hostname: string, port: number = 465): Promise<boolean> {
    return new Promise((resolve) => {
      const options = {
        host: hostname,
        port: port,
        servername: hostname,
        rejectUnauthorized: false, // We want to check manually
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

  private async checkOpenRelay(hostname: string, port: number = 25): Promise<boolean> {
    return new Promise((resolve) => {
      const socket = new net.Socket();
      let step = 0;
      
      socket.setTimeout(10000);
      
      socket.connect(port, hostname, () => {
        // Start SMTP conversation to test relay
      });
      
      socket.on('data', (data) => {
        const response = data.toString();
        
        switch (step) {
          case 0:
            if (response.startsWith('220')) {
              socket.write('HELO test.com\r\n');
              step++;
            } else {
              socket.destroy();
              resolve(false);
            }
            break;
          case 1:
            if (response.startsWith('250')) {
              socket.write('MAIL FROM:<test@external.com>\r\n');
              step++;
            } else {
              socket.destroy();
              resolve(false);
            }
            break;
          case 2:
            if (response.startsWith('250')) {
              socket.write('RCPT TO:<victim@victim.com>\r\n');
              step++;
            } else {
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

  private async getSPFRecord(domain: string): Promise<string> {
    try {
      const records = await resolveTxt(domain);
      const spfRecord = records.find(record => 
        record.some(txt => txt.startsWith('v=spf1'))
      );
      return spfRecord ? spfRecord.join('') : null;
    } catch (error) {
      return null;
    }
  }

  private async checkDKIM(domain: string): Promise<boolean> {
    try {
      // Check for common DKIM selectors
      const selectors = ['default', 'google', 'k1', 's1', 's2', 'dkim'];
      
      for (const selector of selectors) {
        try {
          const dkimDomain = `${selector}._domainkey.${domain}`;
          const records = await resolveTxt(dkimDomain);
          if (records && records.length > 0) {
            return true;
          }
        } catch (error) {
          // Continue to next selector
        }
      }
      
      return false;
    } catch (error) {
      return false;
    }
  }

  private async getDMARCPolicy(domain: string): Promise<string> {
    try {
      const records = await resolveTxt(`_dmarc.${domain}`);
      const dmarcRecord = records.find(record =>
        record.some(txt => txt.startsWith('v=DMARC1'))
      );
      
      if (dmarcRecord) {
        const policy = dmarcRecord.join('').match(/p=([^;]+)/);
        return policy ? policy[1] : null;
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }
}
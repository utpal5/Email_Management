export interface EmailAnalytics {
  messageId: string;
  sender: string;
  senderDomain: string;
  sendingESP?: string;
  timeDelta: number; // milliseconds between sent and received
  receivedAt: Date;
  sentAt: Date;
  serverInfo: ServerSecurityInfo;
}

export interface ServerSecurityInfo {
  mailServer: string;
  isOpenRelay: boolean;
  supportsTLS: boolean;
  hasValidCertificate: boolean;
  spfRecord?: string;
  dkimValid?: boolean;
  dmarcPolicy?: string;
}
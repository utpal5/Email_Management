import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class EmailAnalytics extends Document {
  @Prop({ required: true, unique: true })
  messageId: string;

  @Prop({ required: true })
  sender: string;

  @Prop({ required: true })
  senderDomain: string;

  @Prop()
  sendingESP: string;

  @Prop({ required: true })
  timeDelta: number; // milliseconds

  @Prop({ required: true })
  receivedAt: Date;

  @Prop({ required: true })
  sentAt: Date;

  @Prop({ required: true })
  mailServer: string;

  @Prop({ required: true })
  isOpenRelay: boolean;

  @Prop({ required: true })
  supportsTLS: boolean;

  @Prop({ required: true })
  hasValidCertificate: boolean;

  @Prop()
  spfRecord: string;

  @Prop()
  dkimValid: boolean;

  @Prop()
  dmarcPolicy: string;

  @Prop({ type: Object })
  additionalHeaders: any;
}

export const EmailAnalyticsSchema = SchemaFactory.createForClass(EmailAnalytics);
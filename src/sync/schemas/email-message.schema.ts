import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class EmailMessage extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'EmailAccount' })
  accountId: Types.ObjectId;

  @Prop({ required: true })
  messageId: string;

  @Prop({ required: true })
  uid: number;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  from: { name?: string; address: string }[];

  @Prop({ required: true })
  to: { name?: string; address: string }[];

  @Prop()
  cc: { name?: string; address: string }[];

  @Prop()
  bcc: { name?: string; address: string }[];

  @Prop({ required: true })
  date: Date;

  @Prop({ required: true })
  receivedDate: Date;

  @Prop([String])
  flags: string[];

  @Prop({ type: Object })
  headers: any;

  @Prop({ type: Object })
  body: {
    text?: string;
    html?: string;
  };

  @Prop([Object])
  attachments: {
    filename: string;
    contentType: string;
    size: number;
    contentId?: string;
  }[];

  @Prop({ required: true })
  folder: string;

  @Prop({ required: true })
  size: number;

  @Prop({ default: false })
  processed: boolean;
}

export const EmailMessageSchema = SchemaFactory.createForClass(EmailMessage);
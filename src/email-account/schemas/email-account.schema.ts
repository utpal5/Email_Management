import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum AuthType {
  PLAIN = 'plain',
  LOGIN = 'login',
  OAUTH2 = 'oauth2',
}

@Schema({ timestamps: true })
export class EmailAccount extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  imapHost: string;

  @Prop({ required: true })
  imapPort: number;

  @Prop({ default: true })
  imapSecure: boolean;

  @Prop({ required: true, enum: AuthType })
  authType: AuthType;

  @Prop()
  username: string;

  @Prop()
  password: string;

  @Prop()
  oauthToken: string;

  @Prop()
  oauthRefreshToken: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: Date.now })
  lastSync: Date;

  @Prop({ default: 'INBOX' })
  defaultFolder: string;

  @Prop([String])
  foldersToSync: string[];

  @Prop({ default: false })
  syncInProgress: boolean;

  @Prop()
  displayName: string;
}

export const EmailAccountSchema = SchemaFactory.createForClass(EmailAccount);
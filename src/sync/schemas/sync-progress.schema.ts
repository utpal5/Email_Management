import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum SyncStatus {
  PENDING = 'pending',
  SYNCING = 'syncing',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ERROR = 'error',
}

@Schema({ timestamps: true })
export class SyncProgress extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'EmailAccount' })
  accountId: Types.ObjectId;

  @Prop({ required: true })
  folder: string;

  @Prop({ default: 0 })
  processed: number;

  @Prop({ default: 0 })
  total: number;

  @Prop({ required: true, enum: SyncStatus })
  status: SyncStatus;

  @Prop()
  lastSyncDate: Date;

  @Prop()
  error: string;

  @Prop({ default: 0 })
  newMessages: number;

  @Prop({ default: 0 })
  updatedMessages: number;
}

export const SyncProgressSchema = SchemaFactory.createForClass(SyncProgress);
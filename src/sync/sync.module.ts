import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SyncService } from './sync.service';
import { SyncController } from './sync.controller';
import { EmailAccountModule } from '../email-account/email-account.module';
import { ImapModule } from '../imap/imap.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { SyncProgress, SyncProgressSchema } from './schemas/sync-progress.schema';
import { EmailMessage, EmailMessageSchema } from './schemas/email-message.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SyncProgress.name, schema: SyncProgressSchema },
      { name: EmailMessage.name, schema: EmailMessageSchema },
    ]),
    EmailAccountModule,
    ImapModule,
    AnalyticsModule,
  ],
  controllers: [SyncController],
  providers: [SyncService],
  exports: [SyncService],
})
export class SyncModule {}
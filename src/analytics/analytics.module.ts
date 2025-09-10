import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { SecurityModule } from '../security/security.module';
import { EmailAnalytics, EmailAnalyticsSchema } from './schemas/email-analytics.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: EmailAnalytics.name, schema: EmailAnalyticsSchema }
    ]),
    SecurityModule,
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
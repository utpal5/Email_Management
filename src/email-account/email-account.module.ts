import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EmailAccountService } from './email-account.service';
import { EmailAccountController } from './email-account.controller';
import { EmailAccount, EmailAccountSchema } from './schemas/email-account.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: EmailAccount.name, schema: EmailAccountSchema }
    ]),
  ],
  controllers: [EmailAccountController],
  providers: [EmailAccountService],
  exports: [EmailAccountService],
})
export class EmailAccountModule {}
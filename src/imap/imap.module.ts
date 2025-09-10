import { Module } from '@nestjs/common';
import { ImapService } from './imap.service';
import { ConnectionPoolService } from './connection-pool.service';

@Module({
  providers: [ImapService, ConnectionPoolService],
  exports: [ImapService, ConnectionPoolService],
})
export class ImapModule {}
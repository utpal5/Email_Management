import { Controller, Get, Post, Param, Query, UseGuards, Request, Body } from '@nestjs/common';
import { SyncService } from './sync.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post(':accountId/start')
  async startSync(
    @Param('accountId') accountId: string,
    @Body('folders') folders?: string[],
  ) {
    await this.syncService.startSync(accountId, folders);
    return { message: 'Sync started successfully' };
  }

  @Post(':accountId/pause')
  async pauseSync(@Param('accountId') accountId: string) {
    await this.syncService.pauseSync(accountId);
    return { message: 'Sync paused successfully' };
  }

  @Post(':accountId/resume')
  async resumeSync(@Param('accountId') accountId: string) {
    await this.syncService.resumeSync(accountId);
    return { message: 'Sync resumed successfully' };
  }

  @Get(':accountId/progress')
  async getSyncProgress(@Param('accountId') accountId: string) {
    return this.syncService.getSyncProgress(accountId);
  }

  @Get(':accountId/messages')
  async getMessages(
    @Param('accountId') accountId: string,
    @Query('folder') folder?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    return this.syncService.getEmailMessages(accountId, folder, +page, +limit);
  }
}
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { EmailAccountService } from './email-account.service';
import { CreateEmailAccountDto, UpdateEmailAccountDto } from './dto/email-account.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('email-accounts')
@UseGuards(JwtAuthGuard)
export class EmailAccountController {
  constructor(private readonly emailAccountService: EmailAccountService) {}

  @Post()
  create(@Request() req, @Body() createEmailAccountDto: CreateEmailAccountDto) {
    return this.emailAccountService.create(req.user.userId, createEmailAccountDto);
  }

  @Get()
  findAll(@Request() req) {
    return this.emailAccountService.findAllByUser(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.emailAccountService.findOne(id, req.user.userId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Request() req, @Body() updateEmailAccountDto: UpdateEmailAccountDto) {
    return this.emailAccountService.update(id, req.user.userId, updateEmailAccountDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.emailAccountService.remove(id, req.user.userId);
  }
}
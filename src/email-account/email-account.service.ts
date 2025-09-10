import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { EmailAccount } from './schemas/email-account.schema';
import { CreateEmailAccountDto, UpdateEmailAccountDto } from './dto/email-account.dto';

@Injectable()
export class EmailAccountService {
  constructor(
    @InjectModel(EmailAccount.name) private emailAccountModel: Model<EmailAccount>,
  ) {}

  async create(userId: string, createEmailAccountDto: CreateEmailAccountDto) {
    const emailAccount = new this.emailAccountModel({
      ...createEmailAccountDto,
      userId: new Types.ObjectId(userId),
    });
    return emailAccount.save();
  }

  async findAllByUser(userId: string) {
    return this.emailAccountModel.find({ 
      userId: new Types.ObjectId(userId),
      isActive: true 
    }).exec();
  }

  async findOne(id: string, userId: string) {
    const account = await this.emailAccountModel.findOne({
      _id: new Types.ObjectId(id),
      userId: new Types.ObjectId(userId),
    }).exec();

    if (!account) {
      throw new NotFoundException('Email account not found');
    }
    return account;
  }

  async update(id: string, userId: string, updateEmailAccountDto: UpdateEmailAccountDto) {
    const account = await this.emailAccountModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), userId: new Types.ObjectId(userId) },
      updateEmailAccountDto,
      { new: true },
    ).exec();

    if (!account) {
      throw new NotFoundException('Email account not found');
    }
    return account;
  }

  async remove(id: string, userId: string) {
    const result = await this.emailAccountModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), userId: new Types.ObjectId(userId) },
      { isActive: false },
      { new: true },
    ).exec();

    if (!result) {
      throw new NotFoundException('Email account not found');
    }
    return result;
  }

  async updateSyncStatus(accountId: string, syncInProgress: boolean) {
    return this.emailAccountModel.findByIdAndUpdate(
      accountId,
      { 
        syncInProgress,
        lastSync: syncInProgress ? undefined : new Date()
      },
      { new: true }
    ).exec();
  }
}
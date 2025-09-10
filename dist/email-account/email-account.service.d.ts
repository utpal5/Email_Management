import { Model } from 'mongoose';
import { EmailAccount } from './schemas/email-account.schema';
import { CreateEmailAccountDto, UpdateEmailAccountDto } from './dto/email-account.dto';
export declare class EmailAccountService {
    private emailAccountModel;
    constructor(emailAccountModel: Model<EmailAccount>);
    create(userId: string, createEmailAccountDto: CreateEmailAccountDto): Promise<import("mongoose").Document<unknown, {}, EmailAccount, {}, {}> & EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
    findAllByUser(userId: string): Promise<(import("mongoose").Document<unknown, {}, EmailAccount, {}, {}> & EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    })[]>;
    findOne(id: string, userId: string): Promise<import("mongoose").Document<unknown, {}, EmailAccount, {}, {}> & EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
    update(id: string, userId: string, updateEmailAccountDto: UpdateEmailAccountDto): Promise<import("mongoose").Document<unknown, {}, EmailAccount, {}, {}> & EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
    remove(id: string, userId: string): Promise<import("mongoose").Document<unknown, {}, EmailAccount, {}, {}> & EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
    updateSyncStatus(accountId: string, syncInProgress: boolean): Promise<import("mongoose").Document<unknown, {}, EmailAccount, {}, {}> & EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
}

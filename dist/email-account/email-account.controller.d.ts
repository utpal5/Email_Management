import { EmailAccountService } from './email-account.service';
import { CreateEmailAccountDto, UpdateEmailAccountDto } from './dto/email-account.dto';
export declare class EmailAccountController {
    private readonly emailAccountService;
    constructor(emailAccountService: EmailAccountService);
    create(req: any, createEmailAccountDto: CreateEmailAccountDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/email-account.schema").EmailAccount, {}, {}> & import("./schemas/email-account.schema").EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
    findAll(req: any): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/email-account.schema").EmailAccount, {}, {}> & import("./schemas/email-account.schema").EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    })[]>;
    findOne(id: string, req: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/email-account.schema").EmailAccount, {}, {}> & import("./schemas/email-account.schema").EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
    update(id: string, req: any, updateEmailAccountDto: UpdateEmailAccountDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/email-account.schema").EmailAccount, {}, {}> & import("./schemas/email-account.schema").EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
    remove(id: string, req: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/email-account.schema").EmailAccount, {}, {}> & import("./schemas/email-account.schema").EmailAccount & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
}

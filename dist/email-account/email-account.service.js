"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailAccountService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const email_account_schema_1 = require("./schemas/email-account.schema");
let EmailAccountService = class EmailAccountService {
    constructor(emailAccountModel) {
        this.emailAccountModel = emailAccountModel;
    }
    async create(userId, createEmailAccountDto) {
        const emailAccount = new this.emailAccountModel({
            ...createEmailAccountDto,
            userId: new mongoose_2.Types.ObjectId(userId),
        });
        return emailAccount.save();
    }
    async findAllByUser(userId) {
        return this.emailAccountModel.find({
            userId: new mongoose_2.Types.ObjectId(userId),
            isActive: true
        }).exec();
    }
    async findOne(id, userId) {
        const account = await this.emailAccountModel.findOne({
            _id: new mongoose_2.Types.ObjectId(id),
            userId: new mongoose_2.Types.ObjectId(userId),
        }).exec();
        if (!account) {
            throw new common_1.NotFoundException('Email account not found');
        }
        return account;
    }
    async update(id, userId, updateEmailAccountDto) {
        const account = await this.emailAccountModel.findOneAndUpdate({ _id: new mongoose_2.Types.ObjectId(id), userId: new mongoose_2.Types.ObjectId(userId) }, updateEmailAccountDto, { new: true }).exec();
        if (!account) {
            throw new common_1.NotFoundException('Email account not found');
        }
        return account;
    }
    async remove(id, userId) {
        const result = await this.emailAccountModel.findOneAndUpdate({ _id: new mongoose_2.Types.ObjectId(id), userId: new mongoose_2.Types.ObjectId(userId) }, { isActive: false }, { new: true }).exec();
        if (!result) {
            throw new common_1.NotFoundException('Email account not found');
        }
        return result;
    }
    async updateSyncStatus(accountId, syncInProgress) {
        return this.emailAccountModel.findByIdAndUpdate(accountId, {
            syncInProgress,
            lastSync: syncInProgress ? undefined : new Date()
        }, { new: true }).exec();
    }
};
exports.EmailAccountService = EmailAccountService;
exports.EmailAccountService = EmailAccountService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(email_account_schema_1.EmailAccount.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], EmailAccountService);
//# sourceMappingURL=email-account.service.js.map
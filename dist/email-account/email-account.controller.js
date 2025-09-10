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
exports.EmailAccountController = void 0;
const common_1 = require("@nestjs/common");
const email_account_service_1 = require("./email-account.service");
const email_account_dto_1 = require("./dto/email-account.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let EmailAccountController = class EmailAccountController {
    constructor(emailAccountService) {
        this.emailAccountService = emailAccountService;
    }
    create(req, createEmailAccountDto) {
        return this.emailAccountService.create(req.user.userId, createEmailAccountDto);
    }
    findAll(req) {
        return this.emailAccountService.findAllByUser(req.user.userId);
    }
    findOne(id, req) {
        return this.emailAccountService.findOne(id, req.user.userId);
    }
    update(id, req, updateEmailAccountDto) {
        return this.emailAccountService.update(id, req.user.userId, updateEmailAccountDto);
    }
    remove(id, req) {
        return this.emailAccountService.remove(id, req.user.userId);
    }
};
exports.EmailAccountController = EmailAccountController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, email_account_dto_1.CreateEmailAccountDto]),
    __metadata("design:returntype", void 0)
], EmailAccountController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], EmailAccountController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], EmailAccountController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, email_account_dto_1.UpdateEmailAccountDto]),
    __metadata("design:returntype", void 0)
], EmailAccountController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], EmailAccountController.prototype, "remove", null);
exports.EmailAccountController = EmailAccountController = __decorate([
    (0, common_1.Controller)('email-accounts'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [email_account_service_1.EmailAccountService])
], EmailAccountController);
//# sourceMappingURL=email-account.controller.js.map
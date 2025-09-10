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
exports.SyncController = void 0;
const common_1 = require("@nestjs/common");
const sync_service_1 = require("./sync.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let SyncController = class SyncController {
    constructor(syncService) {
        this.syncService = syncService;
    }
    async startSync(accountId, folders) {
        await this.syncService.startSync(accountId, folders);
        return { message: 'Sync started successfully' };
    }
    async pauseSync(accountId) {
        await this.syncService.pauseSync(accountId);
        return { message: 'Sync paused successfully' };
    }
    async resumeSync(accountId) {
        await this.syncService.resumeSync(accountId);
        return { message: 'Sync resumed successfully' };
    }
    async getSyncProgress(accountId) {
        return this.syncService.getSyncProgress(accountId);
    }
    async getMessages(accountId, folder, page = 1, limit = 50) {
        return this.syncService.getEmailMessages(accountId, folder, +page, +limit);
    }
};
exports.SyncController = SyncController;
__decorate([
    (0, common_1.Post)(':accountId/start'),
    __param(0, (0, common_1.Param)('accountId')),
    __param(1, (0, common_1.Body)('folders')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Array]),
    __metadata("design:returntype", Promise)
], SyncController.prototype, "startSync", null);
__decorate([
    (0, common_1.Post)(':accountId/pause'),
    __param(0, (0, common_1.Param)('accountId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SyncController.prototype, "pauseSync", null);
__decorate([
    (0, common_1.Post)(':accountId/resume'),
    __param(0, (0, common_1.Param)('accountId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SyncController.prototype, "resumeSync", null);
__decorate([
    (0, common_1.Get)(':accountId/progress'),
    __param(0, (0, common_1.Param)('accountId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SyncController.prototype, "getSyncProgress", null);
__decorate([
    (0, common_1.Get)(':accountId/messages'),
    __param(0, (0, common_1.Param)('accountId')),
    __param(1, (0, common_1.Query)('folder')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], SyncController.prototype, "getMessages", null);
exports.SyncController = SyncController = __decorate([
    (0, common_1.Controller)('sync'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [sync_service_1.SyncService])
], SyncController);
//# sourceMappingURL=sync.controller.js.map
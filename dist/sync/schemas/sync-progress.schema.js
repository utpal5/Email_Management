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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncProgressSchema = exports.SyncProgress = exports.SyncStatus = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var SyncStatus;
(function (SyncStatus) {
    SyncStatus["PENDING"] = "pending";
    SyncStatus["SYNCING"] = "syncing";
    SyncStatus["PAUSED"] = "paused";
    SyncStatus["COMPLETED"] = "completed";
    SyncStatus["ERROR"] = "error";
})(SyncStatus || (exports.SyncStatus = SyncStatus = {}));
let SyncProgress = class SyncProgress extends mongoose_2.Document {
};
exports.SyncProgress = SyncProgress;
__decorate([
    (0, mongoose_1.Prop)({ required: true, type: mongoose_2.Types.ObjectId, ref: 'EmailAccount' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], SyncProgress.prototype, "accountId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], SyncProgress.prototype, "folder", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], SyncProgress.prototype, "processed", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], SyncProgress.prototype, "total", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: SyncStatus }),
    __metadata("design:type", String)
], SyncProgress.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], SyncProgress.prototype, "lastSyncDate", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], SyncProgress.prototype, "error", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], SyncProgress.prototype, "newMessages", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], SyncProgress.prototype, "updatedMessages", void 0);
exports.SyncProgress = SyncProgress = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], SyncProgress);
exports.SyncProgressSchema = mongoose_1.SchemaFactory.createForClass(SyncProgress);
//# sourceMappingURL=sync-progress.schema.js.map
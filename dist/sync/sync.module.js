"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const sync_service_1 = require("./sync.service");
const sync_controller_1 = require("./sync.controller");
const email_account_module_1 = require("../email-account/email-account.module");
const imap_module_1 = require("../imap/imap.module");
const analytics_module_1 = require("../analytics/analytics.module");
const sync_progress_schema_1 = require("./schemas/sync-progress.schema");
const email_message_schema_1 = require("./schemas/email-message.schema");
let SyncModule = class SyncModule {
};
exports.SyncModule = SyncModule;
exports.SyncModule = SyncModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: sync_progress_schema_1.SyncProgress.name, schema: sync_progress_schema_1.SyncProgressSchema },
                { name: email_message_schema_1.EmailMessage.name, schema: email_message_schema_1.EmailMessageSchema },
            ]),
            email_account_module_1.EmailAccountModule,
            imap_module_1.ImapModule,
            analytics_module_1.AnalyticsModule,
        ],
        controllers: [sync_controller_1.SyncController],
        providers: [sync_service_1.SyncService],
        exports: [sync_service_1.SyncService],
    })
], SyncModule);
//# sourceMappingURL=sync.module.js.map
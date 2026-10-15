"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var FcmService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FcmService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const app_1 = require("firebase-admin/app");
const messaging_1 = require("firebase-admin/messaging");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let FcmService = FcmService_1 = class FcmService {
    configService;
    logger = new common_1.Logger(FcmService_1.name);
    firebaseApp = null;
    constructor(configService) {
        this.configService = configService;
    }
    onModuleInit() {
        this.initializeFirebase();
    }
    initializeFirebase() {
        try {
            const existingApps = (0, app_1.getApps)();
            if (existingApps.length > 0 && existingApps[0]) {
                this.firebaseApp = existingApps[0];
                this.logger.log('Firebase Admin already initialized.');
                return;
            }
            const serviceAccountPath = this.configService.get('FIREBASE_SERVICE_ACCOUNT_PATH');
            const serviceAccountJson = this.configService.get('FIREBASE_SERVICE_ACCOUNT_JSON');
            if (serviceAccountJson) {
                const credentials = JSON.parse(serviceAccountJson);
                this.firebaseApp = (0, app_1.initializeApp)({
                    credential: (0, app_1.cert)(credentials),
                });
                this.logger.log('Firebase Admin initialized from JSON environment variable.');
            }
            else if (serviceAccountPath) {
                const resolvedPath = path.isAbsolute(serviceAccountPath)
                    ? serviceAccountPath
                    : path.resolve(process.cwd(), serviceAccountPath);
                if (fs.existsSync(resolvedPath)) {
                    const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
                    this.firebaseApp = (0, app_1.initializeApp)({
                        credential: (0, app_1.cert)(serviceAccount),
                    });
                    this.logger.log(`Firebase Admin initialized from file: ${resolvedPath}`);
                }
                else {
                    this.logger.warn(`Firebase service account file not found at: ${resolvedPath}`);
                }
            }
            else {
                if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
                    this.firebaseApp = (0, app_1.initializeApp)({
                        credential: (0, app_1.applicationDefault)(),
                    });
                    this.logger.log('Firebase Admin initialized with applicationDefault credentials.');
                }
                else {
                    this.logger.warn('Neither FIREBASE_SERVICE_ACCOUNT_PATH nor FIREBASE_SERVICE_ACCOUNT_JSON is set. FCM push notifications will be simulated or skipped.');
                }
            }
        }
        catch (error) {
            this.logger.error('Failed to initialize Firebase Admin SDK', error);
        }
    }
    async sendWakeUp(fcmToken, payload = {}) {
        const apps = (0, app_1.getApps)();
        if (!this.firebaseApp && apps.length === 0) {
            this.logger.warn('FCM sendWakeUp called but Firebase Admin is not initialized.');
            return { success: false, error: 'Firebase Admin not initialized' };
        }
        try {
            const dataPayload = {
                action: payload.action || 'ACTION_WAKE_SYNC',
                target: payload.target || 'all',
                timestamp: Date.now().toString(),
            };
            for (const [key, value] of Object.entries(payload)) {
                if (value !== undefined) {
                    dataPayload[key] = String(value);
                }
            }
            const message = {
                token: fcmToken,
                data: dataPayload,
                android: {
                    priority: 'high',
                    ttl: 60 * 1000,
                },
            };
            const messaging = this.firebaseApp ? (0, messaging_1.getMessaging)(this.firebaseApp) : (0, messaging_1.getMessaging)();
            const response = await messaging.send(message);
            this.logger.log(`FCM high-priority wake message sent successfully: ${response}`);
            return { success: true, messageId: response };
        }
        catch (error) {
            this.logger.error(`Error sending FCM wake message: ${error.message}`, error.stack);
            return { success: false, error: error.message };
        }
    }
};
exports.FcmService = FcmService;
exports.FcmService = FcmService = FcmService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], FcmService);
//# sourceMappingURL=fcm.service.js.map
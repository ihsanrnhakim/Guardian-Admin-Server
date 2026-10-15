import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export interface WakeUpPayload {
    action?: 'ACTION_WAKE_SYNC' | 'ACTION_FORCE_BATTERY' | 'ACTION_FORCE_LOCATION' | string;
    target?: string;
    [key: string]: string | undefined;
}
export declare class FcmService implements OnModuleInit {
    private configService;
    private readonly logger;
    private firebaseApp;
    constructor(configService: ConfigService);
    onModuleInit(): void;
    private initializeFirebase;
    sendWakeUp(fcmToken: string, payload?: WakeUpPayload): Promise<{
        success: boolean;
        messageId?: string;
        error?: string;
    }>;
}

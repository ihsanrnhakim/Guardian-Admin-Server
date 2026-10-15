import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { initializeApp, cert, applicationDefault, getApps, App } from 'firebase-admin/app';
import { getMessaging, Message } from 'firebase-admin/messaging';
import * as fs from 'fs';
import * as path from 'path';

export interface WakeUpPayload {
  action?: 'ACTION_WAKE_SYNC' | 'ACTION_FORCE_BATTERY' | 'ACTION_FORCE_LOCATION' | string;
  target?: string;
  [key: string]: string | undefined;
}

@Injectable()
export class FcmService implements OnModuleInit {
  private readonly logger = new Logger(FcmService.name);
  private firebaseApp: App | null = null;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    this.initializeFirebase();
  }

  private initializeFirebase() {
    try {
      const existingApps = getApps();
      if (existingApps.length > 0 && existingApps[0]) {
        this.firebaseApp = existingApps[0];
        this.logger.log('Firebase Admin already initialized.');
        return;
      }

      const serviceAccountPath = this.configService.get<string>('FIREBASE_SERVICE_ACCOUNT_PATH');
      const serviceAccountJson = this.configService.get<string>('FIREBASE_SERVICE_ACCOUNT_JSON');

      if (serviceAccountJson) {
        const credentials = JSON.parse(serviceAccountJson);
        this.firebaseApp = initializeApp({
          credential: cert(credentials),
        });
        this.logger.log('Firebase Admin initialized from JSON environment variable.');
      } else if (serviceAccountPath) {
        const resolvedPath = path.isAbsolute(serviceAccountPath)
          ? serviceAccountPath
          : path.resolve(process.cwd(), serviceAccountPath);

        if (fs.existsSync(resolvedPath)) {
          const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
          this.firebaseApp = initializeApp({
            credential: cert(serviceAccount),
          });
          this.logger.log(`Firebase Admin initialized from file: ${resolvedPath}`);
        } else {
          this.logger.warn(`Firebase service account file not found at: ${resolvedPath}`);
        }
      } else {
        // Fallback to default application credentials if configured
        if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
          this.firebaseApp = initializeApp({
            credential: applicationDefault(),
          });
          this.logger.log('Firebase Admin initialized with applicationDefault credentials.');
        } else {
          this.logger.warn(
            'Neither FIREBASE_SERVICE_ACCOUNT_PATH nor FIREBASE_SERVICE_ACCOUNT_JSON is set. FCM push notifications will be simulated or skipped.',
          );
        }
      }
    } catch (error) {
      this.logger.error('Failed to initialize Firebase Admin SDK', error);
    }
  }

  /**
   * Mengirim silent high-priority data message ke perangkat client untuk remote wake-up.
   */
  async sendWakeUp(
    fcmToken: string,
    payload: WakeUpPayload = {},
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const apps = getApps();
    if (!this.firebaseApp && apps.length === 0) {
      this.logger.warn('FCM sendWakeUp called but Firebase Admin is not initialized.');
      return { success: false, error: 'Firebase Admin not initialized' };
    }

    try {
      const dataPayload: Record<string, string> = {
        action: payload.action || 'ACTION_WAKE_SYNC',
        target: payload.target || 'all',
        timestamp: Date.now().toString(),
      };

      // Add any additional payload properties converting them to strings
      for (const [key, value] of Object.entries(payload)) {
        if (value !== undefined) {
          dataPayload[key] = String(value);
        }
      }

      const message: Message = {
        token: fcmToken,
        data: dataPayload,
        android: {
          priority: 'high',
          ttl: 60 * 1000, // 60 seconds TTL to deliver immediately
        },
      };

      const messaging = this.firebaseApp ? getMessaging(this.firebaseApp) : getMessaging();
      const response = await messaging.send(message);
      this.logger.log(`FCM high-priority wake message sent successfully: ${response}`);
      return { success: true, messageId: response };
    } catch (error: any) {
      this.logger.error(`Error sending FCM wake message: ${error.message}`, error.stack);
      return { success: false, error: error.message };
    }
  }
}

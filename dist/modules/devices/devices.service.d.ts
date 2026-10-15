import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDeviceDto, UpdateDeviceDto } from './dto/device.dto';
import { DeviceStatus } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { FcmService } from '../fcm/fcm.service';
export declare class DevicesService {
    private prisma;
    private eventEmitter;
    private fcmService;
    constructor(prisma: PrismaService, eventEmitter: EventEmitter2, fcmService: FcmService);
    register(dto: RegisterDeviceDto): Promise<{
        deviceId: string;
        deviceName: string;
        brand: string;
        model: string;
        androidVersion: string;
        securityPatch: string | null;
        fcmToken: string | null;
        permissions: import("@prisma/client/runtime/library").JsonValue | null;
        id: string;
        status: import("@prisma/client").$Enums.DeviceStatus;
        lastSeen: Date | null;
        registeredAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<({
        batteryLogs: {
            deviceId: string;
            timestamp: Date;
            id: string;
            level: number;
            isCharging: boolean;
            temperature: number | null;
            voltage: number | null;
        }[];
        _count: {
            installedApps: number;
            alerts: number;
        };
    } & {
        deviceId: string;
        deviceName: string;
        brand: string;
        model: string;
        androidVersion: string;
        securityPatch: string | null;
        fcmToken: string | null;
        permissions: import("@prisma/client/runtime/library").JsonValue | null;
        id: string;
        status: import("@prisma/client").$Enums.DeviceStatus;
        lastSeen: Date | null;
        registeredAt: Date;
        updatedAt: Date;
    })[]>;
    findOne(id: string): Promise<{
        _count: {
            installedApps: number;
            alerts: number;
        };
    } & {
        deviceId: string;
        deviceName: string;
        brand: string;
        model: string;
        androidVersion: string;
        securityPatch: string | null;
        fcmToken: string | null;
        permissions: import("@prisma/client/runtime/library").JsonValue | null;
        id: string;
        status: import("@prisma/client").$Enums.DeviceStatus;
        lastSeen: Date | null;
        registeredAt: Date;
        updatedAt: Date;
    }>;
    findByDeviceId(deviceId: string): Promise<{
        deviceId: string;
        deviceName: string;
        brand: string;
        model: string;
        androidVersion: string;
        securityPatch: string | null;
        fcmToken: string | null;
        permissions: import("@prisma/client/runtime/library").JsonValue | null;
        id: string;
        status: import("@prisma/client").$Enums.DeviceStatus;
        lastSeen: Date | null;
        registeredAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, dto: UpdateDeviceDto): Promise<{
        deviceId: string;
        deviceName: string;
        brand: string;
        model: string;
        androidVersion: string;
        securityPatch: string | null;
        fcmToken: string | null;
        permissions: import("@prisma/client/runtime/library").JsonValue | null;
        id: string;
        status: import("@prisma/client").$Enums.DeviceStatus;
        lastSeen: Date | null;
        registeredAt: Date;
        updatedAt: Date;
    }>;
    updateStatus(deviceId: string, status: DeviceStatus): Promise<{
        deviceId: string;
        deviceName: string;
        brand: string;
        model: string;
        androidVersion: string;
        securityPatch: string | null;
        fcmToken: string | null;
        permissions: import("@prisma/client/runtime/library").JsonValue | null;
        id: string;
        status: import("@prisma/client").$Enums.DeviceStatus;
        lastSeen: Date | null;
        registeredAt: Date;
        updatedAt: Date;
    }>;
    heartbeat(deviceId: string): Promise<{
        deviceId: string;
        deviceName: string;
        brand: string;
        model: string;
        androidVersion: string;
        securityPatch: string | null;
        fcmToken: string | null;
        permissions: import("@prisma/client/runtime/library").JsonValue | null;
        id: string;
        status: import("@prisma/client").$Enums.DeviceStatus;
        lastSeen: Date | null;
        registeredAt: Date;
        updatedAt: Date;
    }>;
    delete(id: string): Promise<{
        message: string;
    }>;
    addBrowsingHistory(deviceId: string, dto: {
        url: string;
        title?: string;
        browser?: string;
    }): Promise<{
        title: string | null;
        deviceId: string;
        url: string;
        browser: string | null;
        id: string;
        visitedAt: Date;
    } | null>;
    getBrowsingHistory(deviceId: string, limit?: number): Promise<{
        title: string | null;
        deviceId: string;
        url: string;
        browser: string | null;
        id: string;
        visitedAt: Date;
    }[]>;
    saveCapture(deviceId: string, dto: {
        cameraType: string;
        base64Image: string;
    }): Promise<any>;
    getCaptures(deviceId: string, limit?: number): Promise<any>;
    clearBrowsingHistory(deviceId: string): Promise<{
        message: string;
    }>;
    clearCaptures(deviceId: string): Promise<{
        message: string;
    }>;
    deleteCapture(deviceId: string, captureId: string): Promise<{
        message: string;
    }>;
    wakeDevice(deviceIdOrId: string, action?: string, target?: string): Promise<{
        success: boolean;
        message: string;
        messageId: string | undefined;
        deviceId: string;
        action: string;
        target: string;
    }>;
}

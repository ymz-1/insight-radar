import { prisma } from '../db.js';

export interface AppSettings {
  monitorIntervalMinutes: number;
  relevanceThreshold: number;
  emailNotifications: boolean;
  websocketNotifications: boolean;
}

const DEFAULTS: AppSettings = {
  monitorIntervalMinutes: 30,
  relevanceThreshold: 50,
  emailNotifications: true,
  websocketNotifications: true,
};

export async function getAppSettings(): Promise<AppSettings> {
  try {
    const rows = await prisma.setting.findMany();
    const map = Object.fromEntries(rows.map(r => [r.key, r.value]));

    return {
      monitorIntervalMinutes: parseInt(map.monitorIntervalMinutes || '', 10) || DEFAULTS.monitorIntervalMinutes,
      relevanceThreshold: parseInt(map.relevanceThreshold || '', 10) || DEFAULTS.relevanceThreshold,
      emailNotifications: map.emailNotifications !== 'false',
      websocketNotifications: map.websocketNotifications !== 'false',
    };
  } catch {
    return { ...DEFAULTS };
  }
}

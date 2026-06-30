import type { Server } from 'socket.io';
import { runHotspotCheck } from './hotspotChecker.js';
import { getAppSettings } from '../utils/appSettings.js';

let schedulerTimer: ReturnType<typeof setInterval> | null = null;
let ioInstance: Server | null = null;

export function setSchedulerIo(io: Server): void {
  ioInstance = io;
}

export async function rescheduleHotspotCheck(): Promise<void> {
  if (schedulerTimer) clearInterval(schedulerTimer);
  if (!ioInstance) return;

  const settings = await getAppSettings();
  const intervalMs = settings.monitorIntervalMinutes * 60 * 1000;

  schedulerTimer = setInterval(async () => {
    console.log('🔄 Running scheduled hotspot check...');
    try {
      await runHotspotCheck(ioInstance!);
      console.log('✅ Scheduled hotspot check completed');
    } catch (error) {
      console.error('❌ Scheduled hotspot check failed:', error);
    }
  }, intervalMs);

  console.log(`⏰ Hotspot check scheduled every ${settings.monitorIntervalMinutes} minutes`);
}

export function stopScheduler(): void {
  if (schedulerTimer) clearInterval(schedulerTimer);
}

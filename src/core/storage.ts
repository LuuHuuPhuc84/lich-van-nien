/**
 * Safe localStorage persistence for Profiles, Lunar Events, Settings, and JSON Backup/Restore.
 */
import type { AppSettings, BackupPayload, LunarEvent, UserProfile } from './types.ts';

const KEYS = {
  profiles: 'lvn_profiles_v1',
  events: 'lvn_events_v1',
  settings: 'lvn_settings_v1'
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'classic',
  wallpaper: 'sakura',
  elderMode: false,
  notificationsEnabled: false
};

export const DEFAULT_EVENTS: LunarEvent[] = [
  {
    id: 'evt-ram-default',
    title: 'Ngày Rằm (cúng gia tiên)',
    day: 15,
    month: 1,
    calendar: 'lunar',
    repeatYearly: true,
    remindDaysBefore: 1,
    note: 'Nhắc chuẩn bị hoa quả, hương đèn cho Rằm tháng Giêng'
  },
  {
    id: 'evt-ong-tao',
    title: 'Tiễn ông Công ông Táo',
    day: 23,
    month: 12,
    calendar: 'lunar',
    repeatYearly: true,
    remindDaysBefore: 1,
    note: 'Làm lễ cúng trước 12h trưa'
  }
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadProfiles(): UserProfile[] {
  return readJson<UserProfile[]>(KEYS.profiles, []);
}

export function saveProfiles(profiles: UserProfile[]): void {
  writeJson(KEYS.profiles, profiles);
}

export function loadEvents(): LunarEvent[] {
  return readJson<LunarEvent[]>(KEYS.events, DEFAULT_EVENTS);
}

export function saveEvents(events: LunarEvent[]): void {
  writeJson(KEYS.events, events);
}

export function loadSettings(): AppSettings {
  return { ...DEFAULT_SETTINGS, ...readJson<Partial<AppSettings>>(KEYS.settings, {}) };
}

export function saveSettings(settings: AppSettings): void {
  writeJson(KEYS.settings, settings);
}

export function createBackupPayload(): BackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profiles: loadProfiles(),
    events: loadEvents(),
    settings: loadSettings()
  };
}

export function restoreFromBackup(rawJson: string): { ok: boolean; message: string; data?: BackupPayload } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
    if (!parsed || !Array.isArray(parsed.profiles) || !Array.isArray(parsed.events)) {
      return { ok: false, message: 'File sao lưu không đúng định dạng Lịch Vạn Niên.' };
    }
    const payload: BackupPayload = {
      version: parsed.version ?? 1,
      exportedAt: parsed.exportedAt ?? new Date().toISOString(),
      profiles: parsed.profiles,
      events: parsed.events,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) }
    };
    saveProfiles(payload.profiles);
    saveEvents(payload.events);
    saveSettings(payload.settings);
    return { ok: true, message: 'Đã phục hồi dữ liệu thành công!', data: payload };
  } catch {
    return { ok: false, message: 'Không thể đọc file JSON. Vui lòng kiểm tra lại file sao lưu.' };
  }
}

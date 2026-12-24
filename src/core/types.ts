export type Gender = 'male' | 'female';
export type ElementType = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';
export type ThemeMode = 'classic' | 'modern' | 'dark';
export type WallpaperMode = 'sakura' | 'bamboo' | 'sunset' | 'night';

export interface SolarDate {
  day: number;
  month: number;
  year: number;
}

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  leap: number; // 0 = normal, 1 = leap month
  jd: number;
}

export interface CanChiPair {
  canIndex: number;
  chiIndex: number;
  can: string;
  chi: string;
  text: string;
}

export interface NapAmInfo {
  index: number;
  canChi: string;
  name: string;
  element: ElementType;
  meaning: string;
}

export interface AuspiciousHour {
  chiIndex: number;
  chi: string;
  range: string;
  star: string;
  isGood: boolean;
}

export interface TrucInfo {
  index: number;
  name: string;
  rating: 'tốt' | 'bình' | 'xấu';
  goodFor: string[];
  avoidFor: string[];
  summary: string;
}

export interface BatTuInfo {
  index: number;
  name: string;
  fullName: string;
  element: ElementType;
  rating: 'tốt' | 'bình' | 'xấu';
  meaning: string;
}

export interface DepartureDirections {
  hyThan: string;
  taiThan: string;
  hacThan: string;
}

export interface DaySummary {
  solar: SolarDate;
  lunar: LunarDate;
  weekday: number; // 0 = Sunday .. 6 = Saturday
  weekdayLabel: string;
  yearCanChi: CanChiPair;
  monthCanChi: CanChiPair;
  dayCanChi: CanChiPair;
  dayNapAm: NapAmInfo;
  monthStatus: 'Hoàng đạo' | 'Hắc đạo' | 'Bình thường';
  tietKhi: string;
  isTietKhiStart: boolean;
  hoangDaoHours: AuspiciousHour[];
  truc: TrucInfo;
  batTu: BatTuInfo;
  directions: DepartureDirections;
  conflictingAges: string[];
  holidays: HolidayItem[];
  score: number; // 0..100 overall day score
}

export interface HolidayItem {
  name: string;
  type: 'solar' | 'lunar';
  important: boolean;
  description?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  birthYear: number; // Solar or birth year
  birthMonth: number;
  birthDay: number;
  gender: Gender;
  relation: 'self' | 'spouse' | 'family' | 'partner' | 'friend';
}

export interface LunarEvent {
  id: string;
  title: string;
  day: number;
  month: number;
  year?: number; // optional year for one-off or reference
  calendar: 'lunar' | 'solar';
  repeatYearly: boolean;
  remindDaysBefore: number; // 0, 1, 2, 3
  note?: string;
}

export interface AppSettings {
  theme: ThemeMode;
  wallpaper: WallpaperMode;
  elderMode: boolean; // large font, high contrast
  notificationsEnabled: boolean;
  defaultProfileId?: string;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  profiles: UserProfile[];
  events: LunarEvent[];
  settings: AppSettings;
}

export type ActivityType =
  | 'all'
  | 'cuoi-hoi'
  | 'khai-truong'
  | 'dong-tho'
  | 'xuat-hanh'
  | 'ky-hop-dong'
  | 'mua-sam'
  | 'cat-toc';

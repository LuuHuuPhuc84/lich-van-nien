/**
 * Vietnamese Solar & Lunar Holidays + Countdown helpers.
 */
import { convertLunar2Solar, diffDaysSolar, jdFromDate } from './lunar.ts';
import type { HolidayItem, LunarDate, SolarDate } from './types.ts';

const SOLAR_HOLIDAYS: Record<string, HolidayItem[]> = {
  '1-1': [{ name: 'Tết Dương lịch', type: 'solar', important: true }],
  '14-2': [{ name: 'Lễ Tình nhân (Valentine)', type: 'solar', important: false }],
  '27-2': [{ name: 'Ngày Thầy thuốc Việt Nam', type: 'solar', important: false }],
  '8-3': [{ name: 'Quốc tế Phụ nữ', type: 'solar', important: true }],
  '26-3': [{ name: 'Ngày thành lập Đoàn TNCS HCM', type: 'solar', important: false }],
  '30-4': [{ name: 'Ngày Giải phóng miền Nam', type: 'solar', important: true }],
  '1-5': [{ name: 'Quốc tế Lao động', type: 'solar', important: true }],
  '19-5': [{ name: 'Ngày sinh Chủ tịch Hồ Chí Minh', type: 'solar', important: false }],
  '1-6': [{ name: 'Quốc tế Thiếu nhi', type: 'solar', important: false }],
  '28-6': [{ name: 'Ngày Gia đình Việt Nam', type: 'solar', important: false }],
  '27-7': [{ name: 'Ngày Thương binh - Liệt sĩ', type: 'solar', important: false }],
  '19-8': [{ name: 'Cách mạng Tháng Tám', type: 'solar', important: false }],
  '2-9': [{ name: 'Quốc khánh Việt Nam', type: 'solar', important: true }],
  '10-10': [{ name: 'Ngày Giải phóng Thủ đô', type: 'solar', important: false }],
  '13-10': [{ name: 'Ngày Doanh nhân Việt Nam', type: 'solar', important: false }],
  '20-10': [{ name: 'Ngày Phụ nữ Việt Nam', type: 'solar', important: true }],
  '20-11': [{ name: 'Ngày Nhà giáo Việt Nam', type: 'solar', important: true }],
  '22-12': [{ name: 'Ngày thành lập QĐND Việt Nam', type: 'solar', important: false }],
  '24-12': [{ name: 'Đêm Giáng sinh (Noel)', type: 'solar', important: false }],
  '25-12': [{ name: 'Lễ Giáng sinh', type: 'solar', important: false }]
};

const LUNAR_HOLIDAYS: Record<string, HolidayItem[]> = {
  '1-1': [{ name: 'Tết Nguyên Đán (Mùng 1)', type: 'lunar', important: true }],
  '2-1': [{ name: 'Mùng 2 Tết Nguyên Đán', type: 'lunar', important: true }],
  '3-1': [{ name: 'Mùng 3 Tết Nguyên Đán', type: 'lunar', important: true }],
  '10-1': [{ name: 'Ngày vía Thần Tài', type: 'lunar', important: true }],
  '15-1': [{ name: 'Tết Nguyên Tiêu (Rằm tháng Giêng)', type: 'lunar', important: true }],
  '3-3': [{ name: 'Tết Hàn Thực', type: 'lunar', important: false }],
  '10-3': [{ name: 'Giỗ Tổ Hùng Vương', type: 'lunar', important: true }],
  '15-4': [{ name: 'Lễ Phật Đản', type: 'lunar', important: true }],
  '5-5': [{ name: 'Tết Đoan Ngọ', type: 'lunar', important: true }],
  '7-7': [{ name: 'Lễ Thất Tịch', type: 'lunar', important: false }],
  '15-7': [{ name: 'Lễ Vu Lan (Rằm tháng 7)', type: 'lunar', important: true }],
  '15-8': [{ name: 'Tết Trung Thu', type: 'lunar', important: true }],
  '9-9': [{ name: 'Tết Trùng Cửu', type: 'lunar', important: false }],
  '10-10': [{ name: 'Tết Thường Tân', type: 'lunar', important: false }],
  '15-10': [{ name: 'Tết Hạ Nguyên', type: 'lunar', important: false }],
  '23-12': [{ name: 'Tiễn ông Công ông Táo', type: 'lunar', important: true }]
};

export function getHolidaysForDate(solar: SolarDate, lunar: LunarDate): HolidayItem[] {
  const result: HolidayItem[] = [];
  const sKey = `${solar.day}-${solar.month}`;
  if (SOLAR_HOLIDAYS[sKey]) result.push(...SOLAR_HOLIDAYS[sKey]);

  if (lunar.leap === 0) {
    const lKey = `${lunar.day}-${lunar.month}`;
    if (LUNAR_HOLIDAYS[lKey]) result.push(...LUNAR_HOLIDAYS[lKey]);
  }
  return result;
}

export interface CountdownTarget {
  name: string;
  targetSolar: SolarDate;
  daysLeft: number;
  lunarLabel: string;
}

export function getUpcomingCountdowns(today: SolarDate): CountdownTarget[] {
  const targets: { name: string; lunarDay: number; lunarMonth: number }[] = [
    { name: 'Tết Nguyên Đán', lunarDay: 1, lunarMonth: 1 },
    { name: 'Giỗ Tổ Hùng Vương', lunarDay: 10, lunarMonth: 3 },
    { name: 'Tết Đoan Ngọ', lunarDay: 5, lunarMonth: 5 },
    { name: 'Lễ Vu Lan', lunarDay: 15, lunarMonth: 7 },
    { name: 'Tết Trung Thu', lunarDay: 15, lunarMonth: 8 },
    { name: 'Ông Công ông Táo', lunarDay: 23, lunarMonth: 12 }
  ];

  const todayJd = jdFromDate(today.day, today.month, today.year);
  const results: CountdownTarget[] = [];

  for (const t of targets) {
    let found: SolarDate | null = null;
    for (let y = today.year - 1; y <= today.year + 2; y++) {
      const s = convertLunar2Solar(t.lunarDay, t.lunarMonth, y, 0);
      if (s && jdFromDate(s.day, s.month, s.year) >= todayJd) {
        found = s;
        break;
      }
    }
    if (found) {
      results.push({
        name: t.name,
        targetSolar: found,
        daysLeft: diffDaysSolar(today, found),
        lunarLabel: `${t.lunarDay}/${t.lunarMonth} Âm lịch`
      });
    }
  }

  // Also add next Rằm (15th) and Mùng 1 (1st)
  return results.sort((a, b) => a.daysLeft - b.daysLeft);
}

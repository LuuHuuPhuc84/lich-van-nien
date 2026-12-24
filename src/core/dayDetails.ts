/**
 * Detailed Vietnamese day attributes:
 * - 12 Trực (Kiến, Trừ, Mãn, Bình, Định, Chấp, Phá, Nguy, Thành, Thu, Khai, Bế)
 * - Nhị Thập Bát Tú (28 sao)
 * - Hướng xuất hành (Hỷ Thần, Tài Thần, Hạc Thần)
 * - Tuổi xung theo ngày
 * - Unified getDaySummary(solar) and activity filter ("Chọn ngày tốt theo việc")
 */
import {
  DIA_CHI,
  THIEN_CAN,
  getDayCanChi,
  getDayHoangDaoStatus,
  getHoangDaoHours,
  getMonthCanChi,
  getNapAm,
  getYearCanChi,
  mod
} from './canchi.ts';
import { getHolidaysForDate } from './holidays.ts';
import {
  WEEKDAY_LABELS,
  convertSolar2Lunar,
  daysInSolarMonth,
  getTietKhiInfo,
  getWeekday,
  jdFromDate
} from './lunar.ts';
import type {
  ActivityType,
  BatTuInfo,
  DaySummary,
  DepartureDirections,
  SolarDate,
  TrucInfo
} from './types.ts';

export const TRUC_12: readonly TrucInfo[] = [
  {
    index: 0,
    name: 'Kiến',
    rating: 'bình',
    goodFor: ['Xuất hành', 'Ký hợp đồng', 'Cầu tài', 'Khai trương'],
    avoidFor: ['Động thổ', 'Đào giếng', 'An táng'],
    summary: 'Khởi đầu mới, thuận lợi cho kế hoạch, xuất hành và mở việc nhỏ.'
  },
  {
    index: 1,
    name: 'Trừ',
    rating: 'tốt',
    goodFor: ['Dọn dẹp', 'Cắt tóc', 'Chữa bệnh', 'Cầu tự', 'Giải trừ'],
    avoidFor: ['Cưới hỏi', 'Khai trương', 'Ký hợp đồng'],
    summary: 'Tốt cho việc loại bỏ cái cũ, vệ sinh, trị bệnh, thanh lọc.'
  },
  {
    index: 2,
    name: 'Mãn',
    rating: 'tốt',
    goodFor: ['Cưới hỏi', 'Khai trương', 'Cầu tài', 'Mua sắm', 'Ký hợp đồng'],
    avoidFor: ['Động thổ', 'An táng'],
    summary: 'Đầy đủ, viên mãn; rất tốt cho giao thương, khai trương, hỷ sự.'
  },
  {
    index: 3,
    name: 'Bình',
    rating: 'bình',
    goodFor: ['Cắt tóc', 'Sửa chữa', 'Gặp gỡ', 'Xuất hành'],
    avoidFor: ['Cưới hỏi lớn', 'Kiện tụng'],
    summary: 'Bình ổn, hài hòa; thích hợp việc thường nhật và hòa giải.'
  },
  {
    index: 4,
    name: 'Định',
    rating: 'tốt',
    goodFor: ['Cưới hỏi', 'Ký hợp đồng', 'Mua sắm', 'Nhập trạch', 'Khai trương'],
    avoidFor: ['Xuất hành xa', 'Kiện tụng'],
    summary: 'Ổn định, bền vững; thuận lợi cho việc cần sự lâu dài.'
  },
  {
    index: 5,
    name: 'Chấp',
    rating: 'bình',
    goodFor: ['Động thổ', 'Xây dựng', 'Ký hợp đồng', 'Cầu tự'],
    avoidFor: ['Xuất hành xa', 'Khai trương lớn'],
    summary: 'Giữ gìn, củng cố; hợp xây dựng nền móng và bảo toàn tài sản.'
  },
  {
    index: 6,
    name: 'Phá',
    rating: 'xấu',
    goodFor: ['Phá dỡ cũ', 'Cắt tóc', 'Trị bệnh'],
    avoidFor: ['Cưới hỏi', 'Khai trương', 'Động thổ', 'Xuất hành', 'Ký hợp đồng'],
    summary: 'Ngày phá; nên tránh các việc trọng đại, chỉ hợp tháo dỡ cái cũ.'
  },
  {
    index: 7,
    name: 'Nguy',
    rating: 'xấu',
    goodFor: ['Cúng tế', 'Nghỉ ngơi', 'Đọc sách'],
    avoidFor: ['Xuất hành', 'Động thổ', 'Khai trương', 'Cưới hỏi', 'Mua sắm'],
    summary: 'Tiềm ẩn rủi ro; nên cẩn trọng khi đi lại và giao dịch lớn.'
  },
  {
    index: 8,
    name: 'Thành',
    rating: 'tốt',
    goodFor: ['Cưới hỏi', 'Khai trương', 'Động thổ', 'Ký hợp đồng', 'Xuất hành', 'Mua sắm'],
    avoidFor: ['Kiện tụng', 'Tranh chấp'],
    summary: 'Thành tựu, hanh thông; là một trong những trực đẹp nhất trong tháng.'
  },
  {
    index: 9,
    name: 'Thu',
    rating: 'bình',
    goodFor: ['Thu hoạch', 'Cầu tài', 'Mua sắm', 'Ký hợp đồng'],
    avoidFor: ['Khai trương', 'An táng', 'Xuất hành'],
    summary: 'Thu gom, tích lũy; thuận lợi thu nợ, cất giữ và kết toán.'
  },
  {
    index: 10,
    name: 'Khai',
    rating: 'tốt',
    goodFor: ['Khai trương', 'Cưới hỏi', 'Xuất hành', 'Động thổ', 'Ký hợp đồng', 'Cắt tóc'],
    avoidFor: ['An táng'],
    summary: 'Khai mở, thông suốt; rất đẹp để khởi sự, khai trương, cưới hỏi.'
  },
  {
    index: 11,
    name: 'Bế',
    rating: 'xấu',
    goodFor: ['Cúng tế', 'Đắp đê', 'Nghỉ ngơi', 'Cắt tóc'],
    avoidFor: ['Khai trương', 'Cưới hỏi', 'Xuất hành', 'Ký hợp đồng', 'Động thổ'],
    summary: 'Bế tắc, thu mình; nên nghỉ ngơi, hoàn thiện nội bộ.'
  }
];

export const BAT_TU_28: readonly BatTuInfo[] = [
  { index: 0, name: 'Giác', fullName: 'Giác Mộc Giao', element: 'Mộc', rating: 'tốt', meaning: 'Tốt cho thi cử, cưới hỏi, xuất hành.' },
  { index: 1, name: 'Cang', fullName: 'Cang Kim Long', element: 'Kim', rating: 'xấu', meaning: 'Nên tránh cưới hỏi và xây cất lớn.' },
  { index: 2, name: 'Đê', fullName: 'Đê Thổ Lạc', element: 'Thổ', rating: 'xấu', meaning: 'Không lợi cho động thổ, xuất hành xa.' },
  { index: 3, name: 'Phòng', fullName: 'Phòng Nhật Thố', element: 'Hỏa', rating: 'tốt', meaning: 'Tốt cho dựng nhà, cưới hỏi, khai trương.' },
  { index: 4, name: 'Tâm', fullName: 'Tâm Nguyệt Hồ', element: 'Thủy', rating: 'xấu', meaning: 'Nên làm việc bình thường, tránh khởi sự.' },
  { index: 5, name: 'Vĩ', fullName: 'Vĩ Hỏa Hổ', element: 'Hỏa', rating: 'tốt', meaning: 'Rất tốt cho hỷ sự, tạo tác, cầu tài.' },
  { index: 6, name: 'Cơ', fullName: 'Cơ Thủy Báo', element: 'Thủy', rating: 'tốt', meaning: 'Thuận lợi kinh doanh, khai trương, tích trữ.' },
  { index: 7, name: 'Đẩu', fullName: 'Đẩu Mộc Giải', element: 'Mộc', rating: 'tốt', meaning: 'Tốt cho mua sắm, sửa chữa, gặp quý nhân.' },
  { index: 8, name: 'Ngưu', fullName: 'Ngưu Kim Ngưu', element: 'Kim', rating: 'xấu', meaning: 'Nên kiêng cưới hỏi và giao dịch lớn.' },
  { index: 9, name: 'Nữ', fullName: 'Nữ Thổ Bức', element: 'Thổ', rating: 'xấu', meaning: 'Không thuận cho khởi công, xuất hành.' },
  { index: 10, name: 'Hư', fullName: 'Hư Nhật Thử', element: 'Hỏa', rating: 'xấu', meaning: 'Nên tĩnh dưỡng, tránh kiện tụng.' },
  { index: 11, name: 'Nguy', fullName: 'Nguy Nguyệt Yến', element: 'Thủy', rating: 'xấu', meaning: 'Cẩn trọng sông nước, đi xa.' },
  { index: 12, name: 'Thất', fullName: 'Thất Hỏa Trư', element: 'Hỏa', rating: 'tốt', meaning: 'Đại cát cho cưới hỏi, xây dựng, khai trương.' },
  { index: 13, name: 'Bích', fullName: 'Bích Thủy Du', element: 'Thủy', rating: 'tốt', meaning: 'Tốt cho học hành, hôn nhân, ký kết.' },
  { index: 14, name: 'Khuê', fullName: 'Khuê Mộc Lang', element: 'Mộc', rating: 'bình', meaning: 'Hợp học thuật, giao lưu; kiêng mở kho lớn.' },
  { index: 15, name: 'Lâu', fullName: 'Lâu Kim Cẩu', element: 'Kim', rating: 'tốt', meaning: 'Thuận lợi tạo tác, cưới hỏi, cầu phúc.' },
  { index: 16, name: 'Vị', fullName: 'Vị Thổ Trĩ', element: 'Thổ', rating: 'tốt', meaning: 'Tốt cho kinh doanh, tụ họp, động thổ.' },
  { index: 17, name: 'Mão', fullName: 'Mão Nhật Kê', element: 'Hỏa', rating: 'xấu', meaning: 'Tránh việc trọng đại, hợp sửa nhỏ.' },
  { index: 18, name: 'Tất', fullName: 'Tất Nguyệt Ô', element: 'Thủy', rating: 'tốt', meaning: 'Đại cát cho xuất hành, cưới hỏi, giao thương.' },
  { index: 19, name: 'Chủy', fullName: 'Chủy Hỏa Hầu', element: 'Hỏa', rating: 'xấu', meaning: 'Nên kiêng động thổ và tranh chấp.' },
  { index: 20, name: 'Sâm', fullName: 'Sâm Thủy Viên', element: 'Thủy', rating: 'tốt', meaning: 'Tốt cho thi cử, ký kết, mở cửa hàng.' },
  { index: 21, name: 'Tỉnh', fullName: 'Tỉnh Mộc Hãn', element: 'Mộc', rating: 'tốt', meaning: 'Tốt cho gieo trồng, sửa nhà, cầu tài.' },
  { index: 22, name: 'Quỷ', fullName: 'Quỷ Kim Dương', element: 'Kim', rating: 'xấu', meaning: 'Nên kiêng cưới hỏi và xuất hành xa.' },
  { index: 23, name: 'Liễu', fullName: 'Liễu Thổ Chướng', element: 'Thổ', rating: 'xấu', meaning: 'Không lợi cho khởi công, khai trương.' },
  { index: 24, name: 'Tinh', fullName: 'Tinh Nhật Mã', element: 'Hỏa', rating: 'bình', meaning: 'Bình ổn cho việc thường ngày và di chuyển.' },
  { index: 25, name: 'Trương', fullName: 'Trương Nguyệt Lộc', element: 'Thủy', rating: 'tốt', meaning: 'Tốt cho cưới hỏi, nhập trạch, cầu lộc.' },
  { index: 26, name: 'Dực', fullName: 'Dực Hỏa Xà', element: 'Hỏa', rating: 'xấu', meaning: 'Tránh mua bán lớn, giữ hòa khí.' },
  { index: 27, name: 'Chẩn', fullName: 'Chẩn Thủy Dẫn', element: 'Thủy', rating: 'tốt', meaning: 'Tốt cho xuất hành, mua sắm, gặp gỡ.' }
];

// Hỷ Thần & Tài Thần by day Thiên Can (0=Giáp .. 9=Quý)
const HY_THAN_BY_CAN: readonly string[] = [
  'Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Nam', 'Đông Nam',
  'Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Nam', 'Đông Nam'
];

const TAI_THAN_BY_CAN: readonly string[] = [
  'Đông Nam', 'Đông Nam', 'Đông', 'Đông', 'Bắc',
  'Nam', 'Tây Nam', 'Tây Nam', 'Tây', 'Tây Bắc'
];

// Hạc Thần direction cycles every 60-day Jiazi cycle (simplified traditional compass)
const HAC_THAN_DIRS: readonly string[] = [
  'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc', 'Bắc', 'Tại Thiên'
];

export function getTruc(monthChiIndex: number, dayChiIndex: number): TrucInfo {
  const idx = mod(dayChiIndex - monthChiIndex, 12);
  return TRUC_12[idx];
}

export function getBatTu(jd: number): BatTuInfo {
  // Traditional alignment: 2000-01-01 (JD 2451545) corresponds to Chuỷ/Sâm alignment
  const idx = mod(jd + 11, 28);
  return BAT_TU_28[idx];
}

export function getDepartureDirections(dayCanIndex: number, jd: number): DepartureDirections {
  const can = mod(dayCanIndex, 10);
  const hacIdx = mod(Math.floor((jd - 1) / 6), HAC_THAN_DIRS.length);
  return {
    hyThan: HY_THAN_BY_CAN[can],
    taiThan: TAI_THAN_BY_CAN[can],
    hacThan: HAC_THAN_DIRS[hacIdx]
  };
}

/**
 * Conflicting ages (Tuổi xung ngày):
 * Traditional formula uses opposite Chi (+6) and +4/-4 Can clash.
 */
export function getConflictingAges(dayCanIndex: number, dayChiIndex: number): string[] {
  const clashChi = mod(dayChiIndex + 6, 12);
  const clashCan1 = mod(dayCanIndex + 6, 10);
  const clashCan2 = mod(dayCanIndex + 4, 10);
  return [
    `${THIEN_CAN[clashCan1]} ${DIA_CHI[clashChi]}`,
    `${THIEN_CAN[clashCan2]} ${DIA_CHI[clashChi]}`
  ];
}

export function getDaySummary(solar: SolarDate): DaySummary {
  const lunar = convertSolar2Lunar(solar.day, solar.month, solar.year);
  const jd = lunar.jd;
  const weekday = getWeekday(jd);
  const yearCanChi = getYearCanChi(lunar.year);
  const monthCanChi = getMonthCanChi(lunar.month, lunar.year);
  const dayCanChi = getDayCanChi(jd);
  const dayNapAm = getNapAm(dayCanChi);
  const monthStatus = getDayHoangDaoStatus(lunar.month, dayCanChi.chiIndex);
  const tietKhi = getTietKhiInfo(jd);
  const hoangDaoHours = getHoangDaoHours(dayCanChi.chiIndex);
  const truc = getTruc(monthCanChi.chiIndex, dayCanChi.chiIndex);
  const batTu = getBatTu(jd);
  const directions = getDepartureDirections(dayCanChi.canIndex, jd);
  const conflictingAges = getConflictingAges(dayCanChi.canIndex, dayCanChi.chiIndex);
  const holidays = getHolidaysForDate(solar, lunar);

  let score = 50;
  if (monthStatus === 'Hoàng đạo') score += 20;
  else if (monthStatus === 'Hắc đạo') score -= 12;

  if (truc.rating === 'tốt') score += 16;
  else if (truc.rating === 'xấu') score -= 16;

  if (batTu.rating === 'tốt') score += 12;
  else if (batTu.rating === 'xấu') score -= 10;

  score = Math.max(10, Math.min(98, score));

  return {
    solar,
    lunar,
    weekday,
    weekdayLabel: WEEKDAY_LABELS[weekday],
    yearCanChi,
    monthCanChi,
    dayCanChi,
    dayNapAm,
    monthStatus,
    tietKhi: tietKhi.name,
    isTietKhiStart: tietKhi.isStart,
    hoangDaoHours,
    truc,
    batTu,
    directions,
    conflictingAges,
    holidays,
    score
  };
}

export const ACTIVITY_OPTIONS: readonly { key: ActivityType; label: string; keyword: string }[] = [
  { key: 'all', label: 'Tất cả ngày đẹp', keyword: '' },
  { key: 'cuoi-hoi', label: 'Cưới hỏi', keyword: 'Cưới hỏi' },
  { key: 'khai-truong', label: 'Khai trương', keyword: 'Khai trương' },
  { key: 'dong-tho', label: 'Động thổ / Xây dựng', keyword: 'Động thổ' },
  { key: 'xuat-hanh', label: 'Xuất hành', keyword: 'Xuất hành' },
  { key: 'ky-hop-dong', label: 'Ký hợp đồng', keyword: 'Ký hợp đồng' },
  { key: 'mua-sam', label: 'Mua sắm lớn', keyword: 'Mua sắm' },
  { key: 'cat-toc', label: 'Cắt tóc', keyword: 'Cắt tóc' }
];

export function isDaySuitableForActivity(day: DaySummary, activity: ActivityType): boolean {
  if (activity === 'all') {
    return day.score >= 70 && day.monthStatus === 'Hoàng đạo';
  }
  const opt = ACTIVITY_OPTIONS.find((a) => a.key === activity);
  if (!opt) return false;
  const goodMatch = day.truc.goodFor.some((g) => g.toLowerCase().includes(opt.keyword.toLowerCase()));
  const avoidMatch = day.truc.avoidFor.some((a) => a.toLowerCase().includes(opt.keyword.toLowerCase()));
  return goodMatch && !avoidMatch && day.score >= 60;
}

export function getMonthDays(month: number, year: number): DaySummary[] {
  const count = daysInSolarMonth(month, year);
  const days: DaySummary[] = [];
  for (let d = 1; d <= count; d++) {
    days.push(getDaySummary({ day: d, month, year }));
  }
  return days;
}

export function getCurrentSolarDateJD(solar: SolarDate): number {
  return jdFromDate(solar.day, solar.month, solar.year);
}

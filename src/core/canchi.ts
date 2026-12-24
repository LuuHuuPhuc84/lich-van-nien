/**
 * Thiên Can, Địa Chi, 60 Lục Thập Hoa Giáp, 30 Ngũ Hành Nạp Âm,
 * Hoàng Đạo / Hắc Đạo hours & days.
 */
import type { AuspiciousHour, CanChiPair, ElementType, NapAmInfo } from './types.ts';

export const THIEN_CAN: readonly string[] = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý'
];

export const DIA_CHI: readonly string[] = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi'
];

export const CON_GIAP: readonly string[] = [
  'Chuột',
  'Trâu',
  'Hổ',
  'Mèo',
  'Rồng',
  'Rắn',
  'Ngựa',
  'Dê',
  'Khỉ',
  'Gà',
  'Chó',
  'Lợn'
];

export const HOUR_RANGES: readonly string[] = [
  '23h–01h',
  '01h–03h',
  '03h–05h',
  '05h–07h',
  '07h–09h',
  '09h–11h',
  '11h–13h',
  '13h–15h',
  '15h–17h',
  '17h–19h',
  '19h–21h',
  '21h–23h'
];

export const STAR_12_NAMES: readonly { name: string; isGood: boolean }[] = [
  { name: 'Thanh Long', isGood: true },
  { name: 'Minh Đường', isGood: true },
  { name: 'Thiên Hình', isGood: false },
  { name: 'Chu Tước', isGood: false },
  { name: 'Kim Quỹ', isGood: true },
  { name: 'Thiên Đức', isGood: true },
  { name: 'Bạch Hổ', isGood: false },
  { name: 'Ngọc Đường', isGood: true },
  { name: 'Thiên Lao', isGood: false },
  { name: 'Huyền Vũ', isGood: false },
  { name: 'Tư Mệnh', isGood: true },
  { name: 'Câu Trận', isGood: false }
];

// Starting chi index of Thanh Long for each hour-branch formula based on day chi % 6
// (Tý/Ngọ->0, Sửu/Mùi->2, Dần/Thân->4, Mão/Dậu->6, Thìn/Tuất->8, Tỵ/Hợi->10)
const THANH_LONG_START_BY_DAY_CHI_MOD6: readonly number[] = [0, 2, 4, 6, 8, 10];

// Hoang dao day chi indices by lunar month (1..12)
// Traditional Thanh Long rule for months:
// Month 1,7 -> Tý(0) starts Thanh Long
// Month 2,8 -> Dần(2)
// Month 3,9 -> Thìn(4)
// Month 4,10 -> Ngọ(6)
// Month 5,11 -> Thân(8)
// Month 6,12 -> Tuất(10)
const DAY_STAR_START_BY_LUNAR_MONTH: readonly number[] = [
  0, 2, 4, 6, 8, 10, 0, 2, 4, 6, 8, 10
];

/**
 * 30 Nạp Âm entries corresponding to consecutive pairs of the 60 Lục Thập Hoa Giáp.
 */
export const NAP_AM_30: readonly { name: string; element: ElementType; meaning: string }[] = [
  { name: 'Hải Trung Kim', element: 'Kim', meaning: 'Vàng trong biển' },
  { name: 'Lư Trung Hỏa', element: 'Hỏa', meaning: 'Lửa trong lò' },
  { name: 'Đại Lâm Mộc', element: 'Mộc', meaning: 'Gỗ rừng lớn' },
  { name: 'Lộ Bàng Thổ', element: 'Thổ', meaning: 'Đất ven đường' },
  { name: 'Kiếm Phong Kim', element: 'Kim', meaning: 'Vàng mũi kiếm' },
  { name: 'Sơn Đầu Hỏa', element: 'Hỏa', meaning: 'Lửa trên núi' },
  { name: 'Giản Hạ Thủy', element: 'Thủy', meaning: 'Nước dưới khe' },
  { name: 'Thành Đầu Thổ', element: 'Thổ', meaning: 'Đất đầu thành' },
  { name: 'Bạch Lạp Kim', element: 'Kim', meaning: 'Vàng sáp ong' },
  { name: 'Dương Liễu Mộc', element: 'Mộc', meaning: 'Gỗ cây liễu' },
  { name: 'Tuyền Trung Thủy', element: 'Thủy', meaning: 'Nước trong suối' },
  { name: 'Ốc Thượng Thổ', element: 'Thổ', meaning: 'Đất nóc nhà' },
  { name: 'Tích Lịch Hỏa', element: 'Hỏa', meaning: 'Lửa sấm sét' },
  { name: 'Tùng Bách Mộc', element: 'Mộc', meaning: 'Gỗ tùng bách' },
  { name: 'Trường Lưu Thủy', element: 'Thủy', meaning: 'Nước chảy dài' },
  { name: 'Sa Trung Kim', element: 'Kim', meaning: 'Vàng trong cát' },
  { name: 'Sơn Hạ Hỏa', element: 'Hỏa', meaning: 'Lửa dưới núi' },
  { name: 'Bình Địa Mộc', element: 'Mộc', meaning: 'Gỗ đồng bằng' },
  { name: 'Bích Thượng Thổ', element: 'Thổ', meaning: 'Đất trên vách' },
  { name: 'Kim Bạch Kim', element: 'Kim', meaning: 'Vàng pha bạc' },
  { name: 'Phúc Đăng Hỏa', element: 'Hỏa', meaning: 'Lửa đèn chụp' },
  { name: 'Thiên Hà Thủy', element: 'Thủy', meaning: 'Nước trên trời' },
  { name: 'Đại Trạch Thổ', element: 'Thổ', meaning: 'Đất nền nhà' },
  { name: 'Thoa Xuyến Kim', element: 'Kim', meaning: 'Vàng trang sức' },
  { name: 'Tang Đố Mộc', element: 'Mộc', meaning: 'Gỗ cây dâu' },
  { name: 'Đại Khê Thủy', element: 'Thủy', meaning: 'Nước khe lớn' },
  { name: 'Sa Trung Thổ', element: 'Thổ', meaning: 'Đất pha cát' },
  { name: 'Thiên Thượng Hỏa', element: 'Hỏa', meaning: 'Lửa trên trời' },
  { name: 'Thạch Lựu Mộc', element: 'Mộc', meaning: 'Gỗ cây lựu đá' },
  { name: 'Đại Hải Thủy', element: 'Thủy', meaning: 'Nước biển lớn' }
];

export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function makeCanChi(canIndex: number, chiIndex: number): CanChiPair {
  const can = mod(canIndex, 10);
  const chi = mod(chiIndex, 12);
  return {
    canIndex: can,
    chiIndex: chi,
    can: THIEN_CAN[can],
    chi: DIA_CHI[chi],
    text: `${THIEN_CAN[can]} ${DIA_CHI[chi]}`
  };
}

export function getYearCanChi(lunarYear: number): CanChiPair {
  return makeCanChi(lunarYear + 6, lunarYear + 8);
}

export function getMonthCanChi(lunarMonth: number, lunarYear: number): CanChiPair {
  const can = mod(lunarYear * 12 + lunarMonth + 3, 10);
  const chi = mod(lunarMonth + 1, 12); // Month 1 = Dần (2)
  return makeCanChi(can, chi);
}

export function getDayCanChi(jd: number): CanChiPair {
  return makeCanChi(jd + 9, jd + 1);
}

/**
 * Index in the 60 Lục Thập Hoa Giáp cycle (0 = Giáp Tý, 1 = Ất Sửu ... 59 = Quý Hợi).
 */
export function getSexagenaryIndex(canChi: CanChiPair): number {
  for (let i = 0; i < 60; i++) {
    if (i % 10 === canChi.canIndex && i % 12 === canChi.chiIndex) {
      return i;
    }
  }
  return 0;
}

export function getNapAm(canChi: CanChiPair): NapAmInfo {
  const sexaIdx = getSexagenaryIndex(canChi);
  const napAmIdx = Math.floor(sexaIdx / 2);
  const entry = NAP_AM_30[napAmIdx];
  return {
    index: napAmIdx,
    canChi: canChi.text,
    name: entry.name,
    element: entry.element,
    meaning: entry.meaning
  };
}

export function getYearNapAm(lunarYear: number): NapAmInfo {
  return getNapAm(getYearCanChi(lunarYear));
}

export function getHoangDaoHours(dayChiIndex: number): AuspiciousHour[] {
  const startChi = THANH_LONG_START_BY_DAY_CHI_MOD6[mod(dayChiIndex, 6)];
  const hours: AuspiciousHour[] = [];
  for (let chi = 0; chi < 12; chi++) {
    const starIdx = mod(chi - startChi, 12);
    const star = STAR_12_NAMES[starIdx];
    hours.push({
      chiIndex: chi,
      chi: DIA_CHI[chi],
      range: HOUR_RANGES[chi],
      star: star.name,
      isGood: star.isGood
    });
  }
  return hours;
}

export function getDayHoangDaoStatus(
  lunarMonth: number,
  dayChiIndex: number
): 'Hoàng đạo' | 'Hắc đạo' | 'Bình thường' {
  const startChi = DAY_STAR_START_BY_LUNAR_MONTH[mod(lunarMonth - 1, 12)];
  const starIdx = mod(dayChiIndex - startChi, 12);
  const star = STAR_12_NAMES[starIdx];
  return star.isGood ? 'Hoàng đạo' : 'Hắc đạo';
}

export function getCanChiOfHour(dayCanIndex: number, hourChiIndex: number): CanChiPair {
  const tyCan = mod(dayCanIndex * 2, 10); // Ngũ Thử Độn rule
  return makeCanChi(tyCan + hourChiIndex, hourChiIndex);
}

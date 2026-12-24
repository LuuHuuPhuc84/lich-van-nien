/**
 * Feng Shui & Age Compatibility Engine (100% deterministic offline rules):
 * - Hợp tuổi / Hợp mệnh (Nạp Âm 40% + Thiên Can 30% + Địa Chi 30%)
 * - Cung Phi Bát Trạch & 8 hướng tốt/xấu
 * - Xem tuổi làm nhà (Tam Tai – Kim Lâu – Hoang Ốc)
 * - Sao hạn năm (Cửu Diệu tinh quân theo tuổi mụ + giới tính)
 * - Daily compatibility check against a user profile
 */
import { DIA_CHI, THIEN_CAN, getYearCanChi, getYearNapAm, mod } from './canchi.ts';
import type { ElementType, Gender, NapAmInfo } from './types.ts';

// Ngũ hành tương sinh (A generates B)
const SINH_MAP: Record<ElementType, ElementType> = {
  Kim: 'Thủy',
  Thủy: 'Mộc',
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim'
};

// Ngũ hành tương khắc (A destroys B)
const KHAC_MAP: Record<ElementType, ElementType> = {
  Kim: 'Mộc',
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim'
};

export function compareElements(
  a: ElementType,
  b: ElementType
): { relation: 'Tương sinh' | 'Bình hòa' | 'Tương khắc'; score: number; detail: string } {
  if (a === b) {
    return { relation: 'Bình hòa', score: 80, detail: `Cùng hành ${a} (tương trợ ổn định)` };
  }
  if (SINH_MAP[a] === b) {
    return { relation: 'Tương sinh', score: 100, detail: `${a} sinh ${b} (rất tốt, hỗ trợ lẫn nhau)` };
  }
  if (SINH_MAP[b] === a) {
    return { relation: 'Tương sinh', score: 95, detail: `${b} sinh ${a} (được nâng đỡ, thuận lợi)` };
  }
  if (KHAC_MAP[a] === b) {
    return { relation: 'Tương khắc', score: 35, detail: `${a} khắc ${b} (nên dung hòa, nhường nhịn)` };
  }
  return { relation: 'Tương khắc', score: 35, detail: `${b} khắc ${a} (cần chú ý tiết chế mâu thuẫn)` };
}

// Thiên Can hợp (Giáp-Kỷ, Ất-Canh, Bính-Tân, Đinh-Nhâm, Mậu-Quý)
const CAN_HOP_PAIRS: readonly [number, number][] = [
  [0, 5],
  [1, 6],
  [2, 7],
  [3, 8],
  [4, 9]
];

// Thiên Can xung
const CAN_XUNG_PAIRS: readonly [number, number][] = [
  [0, 6],
  [1, 7],
  [2, 8],
  [3, 9]
];

export function compareCan(
  canA: number,
  canB: number
): { relation: 'Hợp' | 'Bình hòa' | 'Xung'; score: number; detail: string } {
  const pairMatch = (list: readonly [number, number][]) =>
    list.some(([x, y]) => (x === canA && y === canB) || (x === canB && y === canA));
  if (pairMatch(CAN_HOP_PAIRS)) {
    return {
      relation: 'Hợp',
      score: 100,
      detail: `${THIEN_CAN[canA]} hợp ${THIEN_CAN[canB]} (đồng thuận, dễ phối hợp)`
    };
  }
  if (pairMatch(CAN_XUNG_PAIRS)) {
    return {
      relation: 'Xung',
      score: 35,
      detail: `${THIEN_CAN[canA]} xung ${THIEN_CAN[canB]} (dễ bất đồng quan điểm)`
    };
  }
  return {
    relation: 'Bình hòa',
    score: 70,
    detail: `${THIEN_CAN[canA]} – ${THIEN_CAN[canB]} bình hòa`
  };
}

// Địa Chi Tam hợp groups
const TAM_HOP_GROUPS: readonly number[][] = [
  [8, 0, 4], // Thân - Tý - Thìn
  [2, 6, 10], // Dần - Ngọ - Tuất
  [11, 3, 7], // Hợi - Mão - Mùi
  [5, 9, 1] // Tỵ - Dậu - Sửu
];

// Lục hợp pairs
const LUC_HOP_PAIRS: readonly [number, number][] = [
  [0, 1],
  [2, 11],
  [3, 10],
  [4, 9],
  [5, 8],
  [6, 7]
];

// Lục xung pairs
const LUC_XUNG_PAIRS: readonly [number, number][] = [
  [0, 6],
  [1, 7],
  [2, 8],
  [3, 9],
  [4, 10],
  [5, 11]
];

// Lục hại pairs
const LUC_HAI_PAIRS: readonly [number, number][] = [
  [0, 7],
  [1, 6],
  [2, 5],
  [3, 4],
  [8, 11],
  [9, 10]
];

export function compareChi(
  chiA: number,
  chiB: number
): { relation: 'Tam hợp' | 'Lục hợp' | 'Bình hòa' | 'Lục hại' | 'Lục xung'; score: number; detail: string } {
  const pairMatch = (list: readonly [number, number][]) =>
    list.some(([x, y]) => (x === chiA && y === chiB) || (x === chiB && y === chiA));

  if (chiA === chiB) {
    return {
      relation: 'Bình hòa',
      score: 75,
      detail: `Đồng tuổi ${DIA_CHI[chiA]} (dễ hiểu nhau)`
    };
  }
  if (TAM_HOP_GROUPS.some((g) => g.includes(chiA) && g.includes(chiB))) {
    return {
      relation: 'Tam hợp',
      score: 100,
      detail: `${DIA_CHI[chiA]} – ${DIA_CHI[chiB]} thuộc Tam hợp (cát lành, rất hợp)`
    };
  }
  if (pairMatch(LUC_HOP_PAIRS)) {
    return {
      relation: 'Lục hợp',
      score: 92,
      detail: `${DIA_CHI[chiA]} – ${DIA_CHI[chiB]} Lục hợp (gắn kết, hỗ trợ tốt)`
    };
  }
  if (pairMatch(LUC_XUNG_PAIRS)) {
    return {
      relation: 'Lục xung',
      score: 25,
      detail: `${DIA_CHI[chiA]} – ${DIA_CHI[chiB]} Lục xung (nên thận trọng, hóa giải)`
    };
  }
  if (pairMatch(LUC_HAI_PAIRS)) {
    return {
      relation: 'Lục hại',
      score: 45,
      detail: `${DIA_CHI[chiA]} – ${DIA_CHI[chiB]} Lục hại (dễ phát sinh hiểu lầm)`
    };
  }
  return {
    relation: 'Bình hòa',
    score: 70,
    detail: `${DIA_CHI[chiA]} – ${DIA_CHI[chiB]} không xung không hợp`
  };
}

export interface CompatibilityResult {
  yearA: number;
  yearB: number;
  canChiA: string;
  canChiB: string;
  napAmA: NapAmInfo;
  napAmB: NapAmInfo;
  elementResult: ReturnType<typeof compareElements>;
  canResult: ReturnType<typeof compareCan>;
  chiResult: ReturnType<typeof compareChi>;
  totalScore: number;
  verdict: 'Đại cát' | 'Khá hợp' | 'Bình hòa' | 'Cần dung hòa';
  advice: string;
}

export function checkAgeCompatibility(yearA: number, yearB: number): CompatibilityResult {
  const ccA = getYearCanChi(yearA);
  const ccB = getYearCanChi(yearB);
  const napAmA = getYearNapAm(yearA);
  const napAmB = getYearNapAm(yearB);

  const elementResult = compareElements(napAmA.element, napAmB.element);
  const canResult = compareCan(ccA.canIndex, ccB.canIndex);
  const chiResult = compareChi(ccA.chiIndex, ccB.chiIndex);

  const totalScore = Math.round(
    elementResult.score * 0.4 + canResult.score * 0.3 + chiResult.score * 0.3
  );

  let verdict: CompatibilityResult['verdict'] = 'Bình hòa';
  let advice = 'Hai tuổi ở mức ổn định, bền lâu nếu biết tôn trọng và lắng nghe nhau.';
  if (totalScore >= 85) {
    verdict = 'Đại cát';
    advice = 'Rất tương hợp cả về mệnh lẫn Can Chi, thuận lợi cả trong hôn nhân lẫn hợp tác làm ăn.';
  } else if (totalScore >= 70) {
    verdict = 'Khá hợp';
    advice = 'Tương đối thuận lợi, có sự hỗ trợ lẫn nhau để phát triển bền vững.';
  } else if (totalScore < 55) {
    verdict = 'Cần dung hòa';
    advice = 'Có yếu tố tương khắc hoặc xung, nên khéo léo nhường nhịn và cân bằng trong ứng xử.';
  }

  return {
    yearA,
    yearB,
    canChiA: ccA.text,
    canChiB: ccB.text,
    napAmA,
    napAmB,
    elementResult,
    canResult,
    chiResult,
    totalScore,
    verdict,
    advice
  };
}

/**
 * Evaluate how well a given day matches a user's birth year.
 */
export function checkDayWithBirthYear(
  birthYear: number,
  dayCanIndex: number,
  dayChiIndex: number,
  dayElement: ElementType
): { score: number; status: 'Hợp' | 'Bình' | 'Xung'; summary: string } {
  const userCC = getYearCanChi(birthYear);
  const userNapAm = getYearNapAm(birthYear);
  const el = compareElements(userNapAm.element, dayElement);
  const chi = compareChi(userCC.chiIndex, dayChiIndex);
  const can = compareCan(userCC.canIndex, dayCanIndex);
  const score = Math.round(el.score * 0.4 + chi.score * 0.4 + can.score * 0.2);

  if (chi.relation === 'Lục xung') {
    return { score: Math.min(score, 40), status: 'Xung', summary: `Xung tuổi ${userCC.chi} — nên thận trọng việc lớn.` };
  }
  if (score >= 80) {
    return { score, status: 'Hợp', summary: `Hợp tuổi ${userCC.text} (${el.relation}, ${chi.relation}).` };
  }
  if (score >= 55) {
    return { score, status: 'Bình', summary: `Bình hòa với tuổi ${userCC.text}.` };
  }
  return { score, status: 'Xung', summary: `Hơi khắc nhẹ với tuổi ${userCC.text}.` };
}

// ==========================================
// Cung Phi Bát Trạch & 8 Hướng
// ==========================================
export type CungName = 'Khảm' | 'Ly' | 'Cấn' | 'Đoài' | 'Càn' | 'Khôn' | 'Tốn' | 'Chấn';

export interface CungPhiInfo {
  cung: CungName;
  element: ElementType;
  group: 'Đông tứ mệnh' | 'Tây tứ mệnh';
  goodDirections: { direction: string; star: string; meaning: string }[];
  badDirections: { direction: string; star: string; meaning: string }[];
}

function sumDigitsToOne(n: number): number {
  let s = n;
  while (s >= 10) {
    s = String(s)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return s;
}

const CUNG_DATA: Record<CungName, Omit<CungPhiInfo, 'cung'>> = {
  Khảm: {
    element: 'Thủy',
    group: 'Đông tứ mệnh',
    goodDirections: [
      { direction: 'Đông Nam', star: 'Sinh Khí', meaning: 'Tài lộc, danh tiếng' },
      { direction: 'Đông', star: 'Thiên Y', meaning: 'Sức khỏe, trường thọ' },
      { direction: 'Nam', star: 'Diên Niên', meaning: 'Ổn định, gắn kết' },
      { direction: 'Bắc', star: 'Phục Vị', meaning: 'Bình yên, tinh thần' }
    ],
    badDirections: [
      { direction: 'Tây Nam', star: 'Tuyệt Mệnh', meaning: 'Nên tránh đặt cửa chính' },
      { direction: 'Đông Bắc', star: 'Ngũ Quỷ', meaning: 'Dễ phát sinh tranh cãi' },
      { direction: 'Tây Bắc', star: 'Lục Sát', meaning: 'Tránh hướng bếp' },
      { direction: 'Tây', star: 'Họa Hại', meaning: 'Bất lợi nhẹ' }
    ]
  },
  Ly: {
    element: 'Hỏa',
    group: 'Đông tứ mệnh',
    goodDirections: [
      { direction: 'Đông', star: 'Sinh Khí', meaning: 'Tài lộc, phát đạt' },
      { direction: 'Đông Nam', star: 'Thiên Y', meaning: 'Sức khỏe, quý nhân' },
      { direction: 'Bắc', star: 'Diên Niên', meaning: 'Hòa thuận, bền lâu' },
      { direction: 'Nam', star: 'Phục Vị', meaning: 'Vững vàng, may mắn' }
    ],
    badDirections: [
      { direction: 'Tây Bắc', star: 'Tuyệt Mệnh', meaning: 'Nên tránh' },
      { direction: 'Tây', star: 'Ngũ Quỷ', meaning: 'Cần hóa giải' },
      { direction: 'Tây Nam', star: 'Lục Sát', meaning: 'Dễ xáo trộn' },
      { direction: 'Đông Bắc', star: 'Họa Hại', meaning: 'Trở ngại nhỏ' }
    ]
  },
  Chấn: {
    element: 'Mộc',
    group: 'Đông tứ mệnh',
    goodDirections: [
      { direction: 'Nam', star: 'Sinh Khí', meaning: 'Thịnh vượng, thăng tiến' },
      { direction: 'Bắc', star: 'Thiên Y', meaning: 'An khang, bình ổn' },
      { direction: 'Đông Nam', star: 'Diên Niên', meaning: 'Hạnh phúc gia đạo' },
      { direction: 'Đông', star: 'Phục Vị', meaning: 'Kiên định, tiến bộ' }
    ],
    badDirections: [
      { direction: 'Tây', star: 'Tuyệt Mệnh', meaning: 'Nên tránh' },
      { direction: 'Tây Bắc', star: 'Ngũ Quỷ', meaning: 'Dễ hao tài' },
      { direction: 'Đông Bắc', star: 'Lục Sát', meaning: 'Bất an' },
      { direction: 'Tây Nam', star: 'Họa Hại', meaning: 'Khó khăn nhỏ' }
    ]
  },
  Tốn: {
    element: 'Mộc',
    group: 'Đông tứ mệnh',
    goodDirections: [
      { direction: 'Bắc', star: 'Sinh Khí', meaning: 'Phát tài, vượng khí' },
      { direction: 'Nam', star: 'Thiên Y', meaning: 'Khỏe mạnh, may mắn' },
      { direction: 'Đông', star: 'Diên Niên', meaning: 'Gắn bó, hòa hợp' },
      { direction: 'Đông Nam', star: 'Phục Vị', meaning: 'Bình an, thuận lợi' }
    ],
    badDirections: [
      { direction: 'Đông Bắc', star: 'Tuyệt Mệnh', meaning: 'Nên tránh' },
      { direction: 'Tây Nam', star: 'Ngũ Quỷ', meaning: 'Cẩn trọng thị phi' },
      { direction: 'Tây', star: 'Lục Sát', meaning: 'Dễ trắc trở' },
      { direction: 'Tây Bắc', star: 'Họa Hại', meaning: 'Không thuận lợi' }
    ]
  },
  Càn: {
    element: 'Kim',
    group: 'Tây tứ mệnh',
    goodDirections: [
      { direction: 'Tây', star: 'Sinh Khí', meaning: 'Sự nghiệp, tài lộc' },
      { direction: 'Đông Bắc', star: 'Thiên Y', meaning: 'Sức khỏe, trường thọ' },
      { direction: 'Tây Nam', star: 'Diên Niên', meaning: 'Gia đạo bền vững' },
      { direction: 'Tây Bắc', star: 'Phục Vị', meaning: 'Tự tin, vững chãi' }
    ],
    badDirections: [
      { direction: 'Nam', star: 'Tuyệt Mệnh', meaning: 'Nên tránh' },
      { direction: 'Đông', star: 'Ngũ Quỷ', meaning: 'Dễ bất hòa' },
      { direction: 'Bắc', star: 'Lục Sát', meaning: 'Kém thuận lợi' },
      { direction: 'Đông Nam', star: 'Họa Hại', meaning: 'Tiểu hạn' }
    ]
  },
  Khôn: {
    element: 'Thổ',
    group: 'Tây tứ mệnh',
    goodDirections: [
      { direction: 'Đông Bắc', star: 'Sinh Khí', meaning: 'Tài lộc dồi dào' },
      { direction: 'Tây', star: 'Thiên Y', meaning: 'Bình an, sức khỏe' },
      { direction: 'Tây Bắc', star: 'Diên Niên', meaning: 'Vững bền quan hệ' },
      { direction: 'Tây Nam', star: 'Phục Vị', meaning: 'Ổn định tinh thần' }
    ],
    badDirections: [
      { direction: 'Bắc', star: 'Tuyệt Mệnh', meaning: 'Nên tránh' },
      { direction: 'Đông Nam', star: 'Ngũ Quỷ', meaning: 'Tránh hướng cửa chính' },
      { direction: 'Nam', star: 'Lục Sát', meaning: 'Dễ phiền muộn' },
      { direction: 'Đông', star: 'Họa Hại', meaning: 'Kém hanh thông' }
    ]
  },
  Cấn: {
    element: 'Thổ',
    group: 'Tây tứ mệnh',
    goodDirections: [
      { direction: 'Tây Nam', star: 'Sinh Khí', meaning: 'Phú quý, thăng tiến' },
      { direction: 'Tây Bắc', star: 'Thiên Y', meaning: 'Gặp thầy gặp thuốc' },
      { direction: 'Tây', star: 'Diên Niên', meaning: 'Hòa khí, bền vững' },
      { direction: 'Đông Bắc', star: 'Phục Vị', meaning: 'May mắn, yên ổn' }
    ],
    badDirections: [
      { direction: 'Đông Nam', star: 'Tuyệt Mệnh', meaning: 'Nên tránh' },
      { direction: 'Bắc', star: 'Ngũ Quỷ', meaning: 'Không lợi' },
      { direction: 'Đông', star: 'Lục Sát', meaning: 'Dễ mâu thuẫn' },
      { direction: 'Nam', star: 'Họa Hại', meaning: 'Khó khăn nhẹ' }
    ]
  },
  Đoài: {
    element: 'Kim',
    group: 'Tây tứ mệnh',
    goodDirections: [
      { direction: 'Tây Bắc', star: 'Sinh Khí', meaning: 'Tài lộc, danh vọng' },
      { direction: 'Tây Nam', star: 'Thiên Y', meaning: 'An lành, sức khỏe' },
      { direction: 'Đông Bắc', star: 'Diên Niên', meaning: 'Đoàn kết, lâu dài' },
      { direction: 'Tây', star: 'Phục Vị', meaning: 'Tinh thần vững vàng' }
    ],
    badDirections: [
      { direction: 'Đông', star: 'Tuyệt Mệnh', meaning: 'Nên tránh' },
      { direction: 'Nam', star: 'Ngũ Quỷ', meaning: 'Dễ mất hòa khí' },
      { direction: 'Đông Nam', star: 'Lục Sát', meaning: 'Trở ngại tình cảm' },
      { direction: 'Bắc', star: 'Họa Hại', meaning: 'Kém may' }
    ]
  }
};

export function getCungPhi(birthYear: number, gender: Gender): CungPhiInfo {
  // Traditional rule using sum of last 2 digits (reduced to 1 digit)
  const lastTwoSum = sumDigitsToOne(birthYear % 100);
  let num: number;
  if (birthYear < 2000) {
    num = gender === 'male' ? mod(10 - lastTwoSum, 9) : mod(5 + lastTwoSum, 9);
  } else {
    num = gender === 'male' ? mod(9 - lastTwoSum, 9) : mod(6 + lastTwoSum, 9);
  }
  if (num === 0) num = 9;
  if (num === 5) {
    num = gender === 'male' ? 2 : 8; // Nam 5->Khôn(2), Nữ 5->Cấn(8)
  }

  const mapNumToCung: Record<number, CungName> = {
    1: 'Khảm',
    2: 'Khôn',
    3: 'Chấn',
    4: 'Tốn',
    6: 'Càn',
    7: 'Đoài',
    8: 'Cấn',
    9: 'Ly'
  };
  const cung = mapNumToCung[num];
  return { cung, ...CUNG_DATA[cung] };
}

// ==========================================
// Xem tuổi làm nhà: Tam Tai – Kim Lâu – Hoang Ốc
// ==========================================
export interface HouseBuildingCheck {
  birthYear: number;
  buildYear: number;
  tuoiMu: number;
  tamTai: { bad: boolean; detail: string };
  kimLau: { bad: boolean; type?: string; detail: string };
  hoangOc: { bad: boolean; cung: string; detail: string };
  overallGood: boolean;
  advice: string;
}

const TAM_TAI_MAP: Record<string, readonly number[]> = {
  // Key by Chi group index -> 3 Tam Tai Chi indices
  '8,0,4': [2, 3, 4], // Thân Tý Thìn -> Dần Mão Thìn
  '2,6,10': [8, 9, 10], // Dần Ngọ Tuất -> Thân Dậu Tuất
  '11,3,7': [5, 6, 7], // Hợi Mão Mùi -> Tỵ Ngọ Mùi
  '5,9,1': [11, 0, 1] // Tỵ Dậu Sửu -> Hợi Tý Sửu
};

const HOANG_OC_CUNG: readonly { name: string; bad: boolean; meaning: string }[] = [
  { name: 'Nhất Cát', bad: false, meaning: 'An cư thông suốt, rất tốt.' },
  { name: 'Nhì Nghi', bad: false, meaning: 'Hưng vượng, giàu sang.' },
  { name: 'Tam Địa Sát', bad: true, meaning: 'Bất lợi cho sức khỏe.' },
  { name: 'Tứ Tấn Tài', bad: false, meaning: 'Phúc lộc dồi dào.' },
  { name: 'Ngũ Thọ Tử', bad: true, meaning: 'Dễ chia rẽ, bất an.' },
  { name: 'Lục Hoang Ốc', bad: true, meaning: 'Khó đạt thành tựu.' }
];

export function checkHouseBuilding(birthYear: number, buildYear: number): HouseBuildingCheck {
  const birthChi = getYearCanChi(birthYear).chiIndex;
  const buildChi = getYearCanChi(buildYear).chiIndex;
  const tuoiMu = buildYear - birthYear + 1;

  // Tam Tai
  let tamTaiYears: readonly number[] = [];
  for (const [k, v] of Object.entries(TAM_TAI_MAP)) {
    if (k.split(',').map(Number).includes(birthChi)) {
      tamTaiYears = v;
      break;
    }
  }
  const tamTaiBad = tamTaiYears.includes(buildChi);
  const tamTaiDetail = tamTaiBad
    ? `Phạm Tam Tai năm ${DIA_CHI[buildChi]} (nên tránh khởi công lớn).`
    : `Không phạm Tam Tai năm ${DIA_CHI[buildChi]}.`;

  // Kim Lâu: tuoiMu % 9 in {1, 3, 6, 8}
  const rem = mod(tuoiMu, 9);
  let kimLau: HouseBuildingCheck['kimLau'] = {
    bad: false,
    detail: `Tuổi mụ ${tuoiMu} không phạm Kim Lâu.`
  };
  if (rem === 1) kimLau = { bad: true, type: 'Kim Lâu Thân', detail: `Tuổi mụ ${tuoiMu} phạm Kim Lâu Thân (hại bản thân).` };
  else if (rem === 3) kimLau = { bad: true, type: 'Kim Lâu Thê', detail: `Tuổi mụ ${tuoiMu} phạm Kim Lâu Thê (hại vợ/chồng).` };
  else if (rem === 6) kimLau = { bad: true, type: 'Kim Lâu Tử', detail: `Tuổi mụ ${tuoiMu} phạm Kim Lâu Tử (hại con cái).` };
  else if (rem === 8) kimLau = { bad: true, type: 'Kim Lâu Súc', detail: `Tuổi mụ ${tuoiMu} phạm Kim Lâu Súc (hại tài sản/chăn nuôi).` };

  // Hoang Ốc (starts from Nhất Cát at 10, cycles every 10 and +1 per unit digit)
  const tens = Math.floor(tuoiMu / 10);
  const ones = tuoiMu % 10;
  const startIdx = mod(tens - 1, 6);
  const hoangIdx = mod(startIdx + ones, 6);
  const hc = HOANG_OC_CUNG[hoangIdx];

  const overallGood = !tamTaiBad && !kimLau.bad && !hc.bad;
  const advice = overallGood
    ? `Năm ${buildYear} rất đẹp để tuổi ${birthYear} làm nhà hoặc mua đất!`
    : 'Năm này phạm ít nhất một hạn xây nhà. Có thể cân nhắc mượn tuổi đẹp hoặc dời sang năm kế tiếp.';

  return {
    birthYear,
    buildYear,
    tuoiMu,
    tamTai: { bad: tamTaiBad, detail: tamTaiDetail },
    kimLau,
    hoangOc: { bad: hc.bad, cung: hc.name, detail: `${hc.name}: ${hc.meaning}` },
    overallGood,
    advice
  };
}

// ==========================================
// Sao hạn năm (Cửu Diệu tinh quân)
// ==========================================
export interface AnnualStarInfo {
  tuoiMu: number;
  star: string;
  rating: 'Tốt' | 'Trung bình' | 'Xấu';
  meaning: string;
  luckyColor: string;
}

const MALE_STARS: readonly Omit<AnnualStarInfo, 'tuoiMu'>[] = [
  { star: 'La Hầu', rating: 'Xấu', meaning: 'Cẩn trọng lời nói, thị phi và sức khỏe mắt/tai.', luckyColor: 'Trắng, Đen' },
  { star: 'Thổ Tú', rating: 'Trung bình', meaning: 'Dễ gặp tiểu nhân, nên giữ bình tĩnh tháng 4 và 8 âm.', luckyColor: 'Vàng, Nâu' },
  { star: 'Thủy Diệu', rating: 'Tốt', meaning: 'Tài lộc và tin vui; cẩn trọng khi đi sông nước.', luckyColor: 'Xanh dương, Đen' },
  { star: 'Thái Bạch', rating: 'Xấu', meaning: 'Dễ hao tài tốn của, nên quản lý chi tiêu chặt chẽ.', luckyColor: 'Trắng, Bạc' },
  { star: 'Thái Dương', rating: 'Tốt', meaning: 'Đại cát, công danh rạng rỡ, tài lộc hanh thông.', luckyColor: 'Đỏ, Cam, Tím' },
  { star: 'Vân Hớn', rating: 'Trung bình', meaning: 'Bình ổn, nên giữ hòa khí và tránh nóng nảy.', luckyColor: 'Vàng, Nâu' },
  { star: 'Kế Đô', rating: 'Xấu', meaning: 'Nên cẩn trọng chuyện đi xa, chú ý sức khỏe tinh thần.', luckyColor: 'Trắng, Xanh dương' },
  { star: 'Thái Âm', rating: 'Tốt', meaning: 'Tốt về tài lộc, mua bán và hỷ sự cuối năm.', luckyColor: 'Trắng, Bạc, Xanh' },
  { star: 'Mộc Đức', rating: 'Tốt', meaning: 'An vui, thuận lợi học hành và công việc.', luckyColor: 'Xanh lá, Xanh dương' }
];

const FEMALE_STARS: readonly Omit<AnnualStarInfo, 'tuoiMu'>[] = [
  { star: 'Kế Đô', rating: 'Xấu', meaning: 'Nên giữ tâm bình an, chú ý sức khỏe tháng 3 và 9 âm.', luckyColor: 'Vàng, Trắng' },
  { star: 'Vân Hớn', rating: 'Trung bình', meaning: 'Bình ổn, chú ý sức khỏe tiêu hóa và hòa khí.', luckyColor: 'Vàng, Nâu' },
  { star: 'Mộc Đức', rating: 'Tốt', meaning: 'Cát tinh, tốt cho tình cảm và công danh.', luckyColor: 'Xanh lá, Đen' },
  { star: 'Thái Âm', rating: 'Tốt', meaning: 'Vượng tài lộc, thuận lợi cầu tự và hỷ sự.', luckyColor: 'Trắng, Xanh dương' },
  { star: 'Thổ Tú', rating: 'Trung bình', meaning: 'Cẩn trọng tiểu nhân, đi lại tháng 4 và 8 âm.', luckyColor: 'Vàng, Nâu' },
  { star: 'La Hầu', rating: 'Xấu', meaning: 'Tránh tranh cãi không cần thiết, giữ gìn sức khỏe.', luckyColor: 'Đen, Xanh dương' },
  { star: 'Thái Dương', rating: 'Tốt', meaning: 'May mắn, quý nhân phù trợ, công việc tiến triển.', luckyColor: 'Đỏ, Hồng, Tím' },
  { star: 'Thái Bạch', rating: 'Xấu', meaning: 'Quản lý tài chính cẩn thận, tránh đầu tư mạo hiểm.', luckyColor: 'Trắng, Đen' },
  { star: 'Thủy Diệu', rating: 'Tốt', meaning: 'Có lộc ăn uống, tin vui từ xa.', luckyColor: 'Xanh dương, Trắng' }
];

export function getAnnualStar(birthYear: number, targetYear: number, gender: Gender): AnnualStarInfo {
  const tuoiMu = Math.max(1, targetYear - birthYear + 1);
  const idx = mod(tuoiMu - 1, 9);
  const info = gender === 'male' ? MALE_STARS[idx] : FEMALE_STARS[idx];
  return { tuoiMu, ...info };
}

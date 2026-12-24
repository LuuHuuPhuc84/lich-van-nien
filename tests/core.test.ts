import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getDayCanChi,
  getHoangDaoHours,
  getNapAm,
  getYearCanChi,
  getYearNapAm
} from '../src/core/canchi.ts';
import { computeBiorhythm } from '../src/core/biorhythm.ts';
import { getDaySummary } from '../src/core/dayDetails.ts';
import {
  checkAgeCompatibility,
  checkHouseBuilding,
  getAnnualStar,
  getCungPhi
} from '../src/core/fengshui.ts';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getLeapMonthInLunarYear,
  getTietKhiInfo,
  jdFromDate,
  jdToDate
} from '../src/core/lunar.ts';
import { getQuoteForJD } from '../src/data/quotes.ts';

test('Julian day round-trip is exact', () => {
  const cases = [
    [1, 1, 2000],
    [10, 2, 2024],
    [29, 1, 2025],
    [24, 12, 2026],
    [28, 2, 2028]
  ];
  for (const [d, m, y] of cases) {
    const jd = jdFromDate(d, m, y);
    const back = jdToDate(jd);
    assert.deepEqual(back, { day: d, month: m, year: y });
  }
});

test('Known Vietnamese Tet dates match astronomical algorithm', () => {
  const tets: [number, number, number, number][] = [
    [10, 2, 2024, 2024], // Giáp Thìn
    [29, 1, 2025, 2025], // Ất Tỵ
    [17, 2, 2026, 2026], // Bính Ngọ
    [6, 2, 2027, 2027] // Đinh Mùi
  ];
  for (const [d, m, y, lunarYear] of tets) {
    const l = convertSolar2Lunar(d, m, y);
    assert.equal(l.day, 1, `Expected lunar day 1 for ${d}/${m}/${y}`);
    assert.equal(l.month, 1, `Expected lunar month 1 for ${d}/${m}/${y}`);
    assert.equal(l.year, lunarYear, `Expected lunar year ${lunarYear} for ${d}/${m}/${y}`);
    assert.equal(l.leap, 0);
    const s = convertLunar2Solar(1, 1, lunarYear, 0);
    assert.deepEqual(s, { day: d, month: m, year: y });
  }
});

test('Leap months detected accurately (2023 leap 2, 2025 leap 6)', () => {
  assert.equal(getLeapMonthInLunarYear(2023), 2);
  assert.equal(getLeapMonthInLunarYear(2024), 0);
  assert.equal(getLeapMonthInLunarYear(2025), 6);

  // Verify round-trip inside leap month 6 of 2025
  const s = convertLunar2Solar(1, 6, 2025, 1);
  assert.ok(s !== null, 'Expected valid solar date for leap 6/2025');
  const l = convertSolar2Lunar(s.day, s.month, s.year);
  assert.equal(l.day, 1);
  assert.equal(l.month, 6);
  assert.equal(l.year, 2025);
  assert.equal(l.leap, 1);

  // Non-existent leap month must return null
  assert.equal(convertLunar2Solar(1, 6, 2024, 1), null);
});

test('24 Tiet Khi landmarks match approximate solar dates', () => {
  assert.equal(getTietKhiInfo(jdFromDate(5, 2, 2026)).name, 'Lập xuân');
  assert.equal(getTietKhiInfo(jdFromDate(21, 3, 2026)).name, 'Xuân phân');
  assert.equal(getTietKhiInfo(jdFromDate(22, 6, 2026)).name, 'Hạ chí');
  assert.equal(getTietKhiInfo(jdFromDate(22, 12, 2026)).name, 'Đông chí');
});

test('Year Can Chi and 30 Nap Am mappings are accurate', () => {
  assert.equal(getYearCanChi(1984).text, 'Giáp Tý');
  assert.equal(getYearNapAm(1984).name, 'Hải Trung Kim');
  assert.equal(getYearCanChi(1995).text, 'Ất Hợi');
  assert.equal(getYearNapAm(1995).name, 'Sơn Đầu Hỏa');
  assert.equal(getYearCanChi(2024).text, 'Giáp Thìn');
  assert.equal(getYearCanChi(2025).text, 'Ất Tỵ');
  assert.equal(getYearCanChi(2026).text, 'Bính Ngọ');
  assert.equal(getYearNapAm(2026).name, 'Thiên Hà Thủy');

  // Verify 60 consecutive years cover all 30 Nap Am twice
  const counts = new Map<number, number>();
  for (let y = 1984; y < 1984 + 60; y++) {
    const na = getNapAm(getYearCanChi(y));
    counts.set(na.index, (counts.get(na.index) ?? 0) + 1);
  }
  assert.equal(counts.size, 30);
  for (const v of counts.values()) {
    assert.equal(v, 2);
  }
});

test('Hoang Dao hours always have exactly 6 good and 6 bad hours', () => {
  for (let chi = 0; chi < 12; chi++) {
    const hours = getHoangDaoHours(chi);
    assert.equal(hours.length, 12);
    assert.equal(hours.filter((h) => h.isGood).length, 6);
    assert.equal(hours.filter((h) => !h.isGood).length, 6);
  }
});

test('Day summary integrates lunar, canchi, truc, bat tu, and score cleanly', () => {
  const s = getDaySummary({ day: 24, month: 12, year: 2026 });
  assert.equal(s.yearCanChi.text, 'Bính Ngọ');
  assert.equal(s.dayCanChi.text, getDayCanChi(s.lunar.jd).text);
  assert.ok(s.score >= 10 && s.score <= 98);
  assert.ok(s.conflictingAges.length === 2);
  assert.ok(s.holidays.some((h) => h.name.includes('Giáng sinh')));
});

test('Age compatibility, Cung Phi, House Building, Annual Star, Biorhythm, and Quotes work', () => {
  const c = checkAgeCompatibility(1992, 1996); // Nhâm Thân - Bính Tý (Tam hợp Thân-Tý-Thìn)
  assert.equal(c.chiResult.relation, 'Tam hợp');
  assert.ok(c.totalScore >= 0 && c.totalScore <= 100);

  const cung = getCungPhi(1995, 'male');
  assert.equal(cung.cung, 'Khôn');
  assert.equal(cung.goodDirections.length, 4);
  assert.equal(cung.badDirections.length, 4);

  const hb = checkHouseBuilding(1990, 2026);
  assert.equal(hb.tuoiMu, 37);
  assert.equal(typeof hb.overallGood, 'boolean');

  const star = getAnnualStar(1995, 2026, 'male');
  assert.equal(star.tuoiMu, 32);
  assert.ok(star.star.length > 0);

  const bio = computeBiorhythm({ day: 15, month: 5, year: 1995 }, { day: 24, month: 12, year: 2026 });
  assert.equal(bio.series.length, 15);
  assert.ok(bio.today.physical >= -100 && bio.today.physical <= 100);

  const q1 = getQuoteForJD(2461000);
  const q2 = getQuoteForJD(2461000);
  assert.deepEqual(q1, q2);
});

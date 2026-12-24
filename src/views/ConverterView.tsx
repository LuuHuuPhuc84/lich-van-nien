import { useMemo, useState } from 'react';
import { ArrowLeftRight, CalendarClock, Hourglass } from 'lucide-react';
import { getDaySummary } from '../core/dayDetails.ts';
import { getUpcomingCountdowns } from '../core/holidays.ts';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  diffDaysSolar,
  formatSolarDate,
  getLeapMonthInLunarYear,
  getTodaySolar
} from '../core/lunar.ts';
import type { SolarDate } from '../core/types.ts';

interface ConverterViewProps {
  onJumpToDate: (date: SolarDate) => void;
}

export function ConverterView({ onJumpToDate }: ConverterViewProps) {
  const today = getTodaySolar();
  const [mode, setMode] = useState<'s2l' | 'l2s'>('s2l');
  const [day, setDay] = useState(today.day);
  const [month, setMonth] = useState(today.month);
  const [year, setYear] = useState(today.year);
  const [isLeap, setIsLeap] = useState(false);

  // Date difference calculator
  const [dateA, setDateA] = useState(
    `${today.year}-${String(today.month).padStart(2, '0')}-${String(today.day).padStart(2, '0')}`
  );
  const [dateB, setDateB] = useState(`${today.year + 1}-01-01`);

  const leapMonthOfYear = useMemo(() => getLeapMonthInLunarYear(year), [year]);

  const conversion = useMemo(() => {
    const safeYear = Math.max(1900, Math.min(2100, Number(year) || today.year));
    const safeMonth = Math.max(1, Math.min(12, Number(month) || 1));
    const safeDay = Math.max(1, Math.min(31, Number(day) || 1));

    if (mode === 's2l') {
      const lunar = convertSolar2Lunar(safeDay, safeMonth, safeYear);
      const summary = getDaySummary({ day: safeDay, month: safeMonth, year: safeYear });
      return {
        solar: { day: safeDay, month: safeMonth, year: safeYear },
        lunar,
        summary,
        error: null
      };
    }

    const leapFlag = isLeap && leapMonthOfYear === safeMonth ? 1 : 0;
    const solar = convertLunar2Solar(safeDay, safeMonth, safeYear, leapFlag);
    if (!solar) {
      return { solar: null, lunar: null, summary: null, error: 'Ngày tháng nhuận này không tồn tại trong năm đã chọn.' };
    }
    const summary = getDaySummary(solar);
    return { solar, lunar: summary.lunar, summary, error: null };
  }, [mode, day, month, year, isLeap, leapMonthOfYear, today.year]);

  const diffDays = useMemo(() => {
    const [ay, am, ad] = dateA.split('-').map(Number);
    const [by, bm, bd] = dateB.split('-').map(Number);
    if (!ay || !am || !ad || !by || !bm || !bd) return null;
    return diffDaysSolar({ day: ad, month: am, year: ay }, { day: bd, month: bm, year: by });
  }, [dateA, dateB]);

  const countdowns = useMemo(() => getUpcomingCountdowns(today), [today]);

  return (
    <div className="space-y-4">
      {/* Solar <-> Lunar Converter */}
      <div className="card-surface rounded-3xl p-4 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-accent" /> Đổi ngày Âm ↔ Dương
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl card-alt">
          <button
            type="button"
            onClick={() => setMode('s2l')}
            className={`py-2 text-xs font-bold rounded-xl transition-colors ${
              mode === 's2l' ? 'bg-[var(--accent)] text-white shadow-sm' : 'text-muted'
            }`}
          >
            Dương → Âm
          </button>
          <button
            type="button"
            onClick={() => setMode('l2s')}
            className={`py-2 text-xs font-bold rounded-xl transition-colors ${
              mode === 'l2s' ? 'bg-[var(--accent)] text-white shadow-sm' : 'text-muted'
            }`}
          >
            Âm → Dương
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <label className="block">
            <span className="text-[11px] text-muted font-medium">Ngày</span>
            <input
              type="number"
              min={1}
              max={mode === 'l2s' ? 30 : 31}
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-theme card-surface px-3 py-2 text-sm font-bold"
            />
          </label>
          <label className="block">
            <span className="text-[11px] text-muted font-medium">Tháng</span>
            <input
              type="number"
              min={1}
              max={12}
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-theme card-surface px-3 py-2 text-sm font-bold"
            />
          </label>
          <label className="block">
            <span className="text-[11px] text-muted font-medium">Năm</span>
            <input
              type="number"
              min={1900}
              max={2100}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-theme card-surface px-3 py-2 text-sm font-bold"
            />
          </label>
        </div>

        {mode === 'l2s' && leapMonthOfYear === month && (
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={isLeap}
              onChange={(e) => setIsLeap(e.target.checked)}
              className="accent-[var(--accent)] w-4 h-4"
            />
            Tháng {month} nhuận (năm {year} có tháng {leapMonthOfYear} nhuận)
          </label>
        )}

        {conversion.error ? (
          <div className="rounded-2xl p-3 text-xs font-semibold" style={{ backgroundColor: 'var(--bad-bg)', color: 'var(--bad)' }}>
            {conversion.error}
          </div>
        ) : conversion.summary && conversion.solar && conversion.lunar ? (
          <div className="rounded-2xl card-alt p-4 space-y-2 text-center">
            <div className="text-xs text-muted uppercase font-semibold">
              {mode === 's2l' ? 'Kết quả Âm lịch' : 'Kết quả Dương lịch'}
            </div>
            <div className="text-2xl font-extrabold text-accent">
              {mode === 's2l'
                ? `${conversion.lunar.day}/${conversion.lunar.month}/${conversion.lunar.year}${conversion.lunar.leap ? ' (Nhuận)' : ''}`
                : `${conversion.summary.weekdayLabel}, ${formatSolarDate(conversion.solar)}`}
            </div>
            <div className="text-xs text-muted">
              {conversion.summary.weekdayLabel} • Năm {conversion.summary.yearCanChi.text} • Tháng{' '}
              {conversion.summary.monthCanChi.text} • Ngày {conversion.summary.dayCanChi.text}
            </div>
            <div className="text-xs font-medium">
              Mệnh: {conversion.summary.dayNapAm.name} ({conversion.summary.dayNapAm.element}) • Tiết{' '}
              {conversion.summary.tietKhi}
            </div>
            <button
              type="button"
              onClick={() => onJumpToDate(conversion.solar!)}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-full bg-[var(--accent)] text-white"
            >
              Mở tờ lịch ngày này
            </button>
          </div>
        ) : null}
      </div>

      {/* Date distance calculator */}
      <div className="card-surface rounded-2xl p-4 space-y-3">
        <h3 className="text-sm font-bold flex items-center gap-1.5">
          <CalendarClock className="w-4 h-4 text-accent" /> Tính khoảng cách giữa 2 ngày
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="text-[11px] text-muted">Từ ngày</span>
            <input
              type="date"
              value={dateA}
              onChange={(e) => setDateA(e.target.value)}
              className="mt-1 w-full rounded-xl border border-theme card-surface px-2.5 py-2 text-xs font-semibold"
            />
          </label>
          <label className="block">
            <span className="text-[11px] text-muted">Đến ngày</span>
            <input
              type="date"
              value={dateB}
              onChange={(e) => setDateB(e.target.value)}
              className="mt-1 w-full rounded-xl border border-theme card-surface px-2.5 py-2 text-xs font-semibold"
            />
          </label>
        </div>
        {diffDays !== null && (
          <div className="rounded-xl card-alt p-3 text-center">
            <span className="text-2xl font-extrabold text-accent">{Math.abs(diffDays)}</span>
            <span className="text-xs font-semibold ml-1.5">
              ngày ({(Math.abs(diffDays) / 7).toFixed(1)} tuần)
            </span>
            <div className="text-[11px] text-muted mt-0.5">
              {diffDays >= 0 ? 'Ngày B sau ngày A' : 'Ngày B trước ngày A'}
            </div>
          </div>
        )}
      </div>

      {/* Upcoming Vietnamese holiday countdowns */}
      <div className="card-surface rounded-2xl p-4 space-y-2.5">
        <h3 className="text-sm font-bold flex items-center gap-1.5">
          <Hourglass className="w-4 h-4 text-accent" /> Đếm ngược ngày lễ sắp tới
        </h3>
        <div className="space-y-2">
          {countdowns.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => onJumpToDate(item.targetSolar)}
              className="w-full text-left rounded-xl p-2.5 card-alt flex items-center justify-between hover:opacity-90"
            >
              <div>
                <div className="text-xs font-bold">{item.name}</div>
                <div className="text-[11px] text-muted">
                  {formatSolarDate(item.targetSolar)} ({item.lunarLabel})
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-extrabold text-accent">
                  {item.daysLeft === 0 ? 'Hôm nay' : `${item.daysLeft} ngày`}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

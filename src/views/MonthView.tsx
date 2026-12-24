import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  getMonthDays,
  isDaySuitableForActivity
} from '../core/dayDetails.ts';
import { getTodaySolar, isSameSolarDate } from '../core/lunar.ts';
import type { ActivityType, LunarEvent, SolarDate } from '../core/types.ts';

interface MonthViewProps {
  selectedDate: SolarDate;
  onSelectDateAndOpenToday: (date: SolarDate) => void;
  events: LunarEvent[];
}

const HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function MonthView({ selectedDate, onSelectDateAndOpenToday, events }: MonthViewProps) {
  const [viewMonth, setViewMonth] = useState(selectedDate.month);
  const [viewYear, setViewYear] = useState(selectedDate.year);
  const [activity, setActivity] = useState<ActivityType>('all');
  const [showFilter, setShowFilter] = useState(false);

  const today = getTodaySolar();
  const monthDays = useMemo(() => getMonthDays(viewMonth, viewYear), [viewMonth, viewYear]);

  // Monday-first grid offset (weekday: 0=Sun -> 6, 1=Mon -> 0)
  const firstOffset = (monthDays[0].weekday + 6) % 7;

  const shiftMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    setViewMonth(m);
    setViewYear(y);
  };

  const suitableDays = useMemo(() => {
    if (!showFilter) return [];
    return monthDays.filter((d) => isDaySuitableForActivity(d, activity));
  }, [monthDays, activity, showFilter]);

  const hasEvent = (solar: SolarDate, lunarDay: number, lunarMonth: number, lunarLeap: number) =>
    events.some((ev) => {
      if (ev.calendar === 'solar') {
        return ev.day === solar.day && ev.month === solar.month && (ev.repeatYearly || ev.year === solar.year);
      }
      return (
        lunarLeap === 0 &&
        ev.day === lunarDay &&
        ev.month === lunarMonth &&
        (ev.repeatYearly || ev.year === solar.year)
      );
    });

  return (
    <div className="space-y-4">
      <div className="card-surface rounded-3xl overflow-hidden shadow-sm">
        {/* Month Header */}
        <div className="accent-header px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Tháng trước"
            className="p-2 rounded-full bg-white/15 hover:bg-white/25"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <div className="text-base font-bold">
              Tháng {viewMonth} / {viewYear}
            </div>
            <div className="text-[11px] text-[var(--accent-text)]">
              {monthDays[0].lunar.month}/{monthDays[0].lunar.year} – {monthDays[monthDays.length - 1].lunar.month}/{monthDays[monthDays.length - 1].lunar.year} ÂL
            </div>
          </div>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Tháng sau"
            className="p-2 rounded-full bg-white/15 hover:bg-white/25"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Weekday labels */}
        <div className="grid grid-cols-7 text-center text-[11px] font-bold py-2 border-b border-theme">
          {HEADERS.map((h, i) => (
            <div key={h} className={i === 6 ? 'text-accent' : 'text-muted'}>
              {h}
            </div>
          ))}
        </div>

        {/* Grid cells */}
        <div className="grid grid-cols-7 gap-y-1 p-2">
          {Array.from({ length: firstOffset }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}

          {monthDays.map((d) => {
            const isTodayCell = isSameSolarDate(d.solar, today);
            const isSelected = isSameSolarDate(d.solar, selectedDate);
            const isSpecialLunar = d.lunar.day === 1 || d.lunar.day === 15;
            const isFilteredMatch = showFilter && isDaySuitableForActivity(d, activity);
            const hasEvt = hasEvent(d.solar, d.lunar.day, d.lunar.month, d.lunar.leap);

            return (
              <button
                key={d.solar.day}
                type="button"
                onClick={() => onSelectDateAndOpenToday(d.solar)}
                className={`relative flex flex-col items-center justify-center rounded-xl py-1.5 min-h-[54px] transition-all border ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--surface-alt)] font-bold'
                    : isFilteredMatch
                    ? 'border-emerald-500 bg-[var(--good-bg)]'
                    : isTodayCell
                    ? 'border-[var(--accent)]/60 font-bold'
                    : 'border-transparent hover:bg-[var(--surface-alt)]/50'
                }`}
              >
                <span
                  className={`text-sm font-bold leading-tight ${
                    d.weekday === 0 ? 'text-accent' : ''
                  }`}
                >
                  {d.solar.day}
                </span>
                <span
                  className={`text-[10px] leading-tight mt-0.5 ${
                    isSpecialLunar ? 'text-accent font-bold' : 'text-muted'
                  }`}
                >
                  {d.lunar.day === 1 ? `${d.lunar.day}/${d.lunar.month}` : d.lunar.day}
                </span>
                <div className="flex gap-0.5 mt-0.5 h-1.5">
                  {d.monthStatus === 'Hoàng đạo' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Hoàng đạo" />
                  )}
                  {(d.holidays.length > 0 || hasEvt) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" title="Sự kiện/Lễ" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="px-4 py-2.5 border-t border-theme flex flex-wrap gap-3 text-[11px] text-muted">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Hoàng đạo
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500" /> Lễ / Sự kiện
          </span>
          <span className="text-accent font-semibold">Đỏ = Mùng 1 / Rằm / CN</span>
        </div>
      </div>

      {/* Filter good days by activity */}
      <div className="card-surface rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-accent" /> Chọn ngày tốt theo việc
          </h3>
          <button
            type="button"
            onClick={() => setShowFilter((prev) => !prev)}
            className="text-xs font-semibold px-3 py-1 rounded-full card-alt text-accent"
          >
            {showFilter ? 'Ẩn lọc' : 'Bật lọc'}
          </button>
        </div>

        {showFilter && (
          <>
            <div className="flex flex-wrap gap-1.5">
              {ACTIVITY_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setActivity(opt.key)}
                  className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${
                    activity === opt.key
                      ? 'bg-[var(--accent)] text-white border-transparent'
                      : 'border-theme hover:bg-[var(--surface-alt)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {suitableDays.length === 0 ? (
                <p className="text-xs text-muted py-2">
                  Không có ngày thật đẹp cho mục đích này trong tháng {viewMonth}. Thử chuyển tháng kế tiếp.
                </p>
              ) : (
                suitableDays.map((d) => (
                  <button
                    key={d.solar.day}
                    type="button"
                    onClick={() => onSelectDateAndOpenToday(d.solar)}
                    className="w-full text-left rounded-xl p-2.5 card-alt flex items-center justify-between hover:opacity-90"
                  >
                    <div>
                      <div className="text-xs font-bold">
                        {d.weekdayLabel}, {d.solar.day}/{d.solar.month}/{d.solar.year}
                        <span className="text-accent ml-1.5">
                          ({d.lunar.day}/{d.lunar.month} ÂL)
                        </span>
                      </div>
                      <div className="text-[11px] text-muted mt-0.5">
                        Trực {d.truc.name} • {d.monthStatus} • Sao {d.batTu.name}
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-emerald-700 bg-[var(--good-bg)] px-2 py-1 rounded-lg">
                      {d.score}đ
                    </span>
                  </button>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

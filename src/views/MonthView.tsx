import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Filter, Plus, Star } from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  getDaySummary,
  getMonthDays,
  isDaySuitableForActivity
} from '../core/dayDetails.ts';
import { formatSolarDate, getTodaySolar, isSameSolarDate } from '../core/lunar.ts';
import type { ActivityType, LunarEvent, SolarDate } from '../core/types.ts';

interface MonthViewProps {
  selectedDate: SolarDate;
  onSelectDateAndOpenToday: (date: SolarDate) => void;
  onAddEventClick: () => void;
  events: LunarEvent[];
}

const HEADERS = ['Hai', 'Ba', 'Bốn', 'Năm', 'Sáu', 'Bảy', 'CN'];

export function MonthView({
  selectedDate,
  onSelectDateAndOpenToday,
  onAddEventClick,
  events
}: MonthViewProps) {
  const [viewMonth, setViewMonth] = useState(selectedDate.month);
  const [viewYear, setViewYear] = useState(selectedDate.year);
  const [activeDate, setActiveDate] = useState<SolarDate>(selectedDate);
  const [activity, setActivity] = useState<ActivityType>('all');
  const [showFilter, setShowFilter] = useState(false);

  const today = getTodaySolar();
  const monthDays = useMemo(() => getMonthDays(viewMonth, viewYear), [viewMonth, viewYear]);
  const activeSummary = useMemo(() => getDaySummary(activeDate), [activeDate]);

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
    <div className="space-y-3 -mx-3.5 -mt-3.5">
      {/* Red header bar with pill month selector (Matches Screenshot 3) */}
      <div className="accent-header px-3.5 py-3 flex items-center justify-between shadow-sm">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label="Tháng trước"
          className="p-1.5 rounded-full bg-white/15 hover:bg-white/25"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="border border-amber-300/80 rounded-full px-5 py-1.5 text-sm font-bold text-amber-200 bg-black/10">
          Tháng {viewMonth} - {viewYear}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Tháng sau"
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onAddEventClick}
            aria-label="Thêm sự kiện"
            className="p-1.5 rounded-md border border-amber-300/80 text-amber-200 hover:bg-white/15"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Crisp bordered calendar grid */}
      <div className="card-surface overflow-hidden">
        <div className="grid grid-cols-7 text-center text-xs font-bold py-2.5 border-b border-theme">
          {HEADERS.map((h, i) => (
            <div key={h} className={i === 6 ? 'text-[#DC2626]' : 'text-muted'}>
              {h}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {Array.from({ length: firstOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="border-b border-r border-theme/60 min-h-[58px] bg-black/[0.02]" />
          ))}

          {monthDays.map((d) => {
            const isTodayCell = isSameSolarDate(d.solar, today);
            const isActive = isSameSolarDate(d.solar, activeDate);
            const isSpecialLunar = d.lunar.day === 1 || d.lunar.day === 15;
            const isFilteredMatch = showFilter && isDaySuitableForActivity(d, activity);
            const hasEvt = hasEvent(d.solar, d.lunar.day, d.lunar.month, d.lunar.leap);

            let cellBg = '';
            if (isSpecialLunar) cellBg = 'bg-[#FF4D5E] text-white';
            else if (isFilteredMatch) cellBg = 'bg-[var(--good-bg)]';
            else if (isTodayCell || isActive) cellBg = 'bg-[#FFEED8]';

            return (
              <button
                key={d.solar.day}
                type="button"
                onClick={() => setActiveDate(d.solar)}
                className={`relative flex flex-col items-center justify-center min-h-[58px] border-b border-r border-theme/60 transition-colors ${cellBg} ${
                  isActive && !isSpecialLunar ? 'ring-2 ring-inset ring-[#DC2626]' : ''
                }`}
              >
                {/* Top-right Hoang Dao / Hac Dao dot */}
                <span
                  className={`absolute top-1 right-1 w-2.5 h-2.5 rounded-full ${
                    d.monthStatus === 'Hoàng đạo'
                      ? 'bg-amber-400 ring-1 ring-amber-200'
                      : 'bg-slate-300/90'
                  }`}
                  title={d.monthStatus}
                />

                {hasEvt && (
                  <span className="absolute top-1 left-1 w-2 h-2 rounded-full bg-rose-600" />
                )}

                <span
                  className={`text-base font-bold leading-tight ${
                    isSpecialLunar ? 'text-white' : d.weekday === 0 ? 'text-[#DC2626]' : ''
                  }`}
                >
                  {d.solar.day}
                </span>
                <span
                  className={`text-[11px] leading-tight mt-0.5 font-medium ${
                    isSpecialLunar
                      ? 'text-white/95 font-bold'
                      : d.weekday === 0
                      ? 'text-[#DC2626]/80'
                      : 'text-muted'
                  }`}
                >
                  {d.lunar.day === 1 || d.lunar.day === 15
                    ? `${d.lunar.day}/${d.lunar.month}`
                    : d.lunar.day}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Detail Card (Matches Screenshot 3 bottom) */}
      <div className="px-3.5">
        <div className="card-surface rounded-2xl p-4 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-lg font-bold text-[#DC2626]">{activeSummary.weekdayLabel}</div>
              <div className="text-xl font-extrabold text-[#B91C1C]">
                {formatSolarDate(activeSummary.solar)}
              </div>
              <div className="text-xs font-medium text-muted">
                (Âm lịch: {activeSummary.lunar.day}/{activeSummary.lunar.month}/
                {activeSummary.lunar.year}
                {activeSummary.lunar.leap ? ' nhuận' : ''})
              </div>
            </div>

            <div className="text-right text-xs space-y-1">
              <div>
                <span className="text-muted">Ngày </span>
                <b>{activeSummary.dayCanChi.text}</b>
              </div>
              <div>
                <span className="text-muted">Tháng </span>
                <b>{activeSummary.monthCanChi.text}</b>
              </div>
              <div>
                <span className="text-muted">Năm </span>
                <b>{activeSummary.yearCanChi.text}</b>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-theme flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-sm font-extrabold text-amber-500 uppercase">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              NGÀY {activeSummary.monthStatus.toUpperCase()}
            </div>
            <button
              type="button"
              onClick={() => onSelectDateAndOpenToday(activeSummary.solar)}
              className="px-4 py-2 rounded-xl bg-[#C81E1E] text-white text-xs font-bold shadow-sm active:scale-95 transition-transform"
            >
              Xem chi tiết
            </button>
          </div>
        </div>
      </div>

      {/* Filter good days by activity */}
      <div className="px-3.5 pb-2">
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
                    Không có ngày thật đẹp cho mục đích này trong tháng {viewMonth}.
                  </p>
                ) : (
                  suitableDays.map((d) => (
                    <button
                      key={d.solar.day}
                      type="button"
                      onClick={() => onSelectDateAndOpenToday(d.solar)}
                      className="w-full text-left rounded-xl p-2.5 card-alt flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold">
                          {d.weekdayLabel}, {d.solar.day}/{d.solar.month}/{d.solar.year}{' '}
                          <span className="text-accent">({d.lunar.day}/{d.lunar.month} ÂL)</span>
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
    </div>
  );
}

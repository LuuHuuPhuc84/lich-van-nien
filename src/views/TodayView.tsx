import { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  RotateCcw,
  Share2,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { checkDayWithBirthYear } from '../core/fengshui.ts';
import { addDaysToSolar, getTodaySolar, isSameSolarDate } from '../core/lunar.ts';
import { generateCalendarCardBlob } from '../core/shareCard.ts';
import type { DaySummary, LunarEvent, SolarDate, UserProfile } from '../core/types.ts';
import { getQuoteForJD } from '../data/quotes.ts';

interface TodayViewProps {
  selectedDate: SolarDate;
  day: DaySummary;
  onSelectDate: (date: SolarDate) => void;
  defaultProfile?: UserProfile;
  eventsForDay: LunarEvent[];
}

export function TodayView({
  selectedDate,
  day,
  onSelectDate,
  defaultProfile,
  eventsForDay
}: TodayViewProps) {
  const touchStartX = useRef<number | null>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const quote = getQuoteForJD(day.lunar.jd);
  const isToday = isSameSolarDate(selectedDate, getTodaySolar());

  const profileMatch = defaultProfile
    ? checkDayWithBirthYear(
        defaultProfile.birthYear,
        day.dayCanChi.canIndex,
        day.dayCanChi.chiIndex,
        day.dayNapAm.element
      )
    : null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 55) {
      onSelectDate(addDaysToSolar(selectedDate, dx < 0 ? 1 : -1));
    }
  };

  const handleShareImage = async () => {
    setShareMsg('Đang tạo ảnh tờ lịch...');
    try {
      const blob = await generateCalendarCardBlob(day, quote.text, quote.author);
      if (!blob) {
        setShareMsg('Không thể tạo ảnh trên trình duyệt này.');
        return;
      }
      const fileName = `lich-${day.solar.day}-${day.solar.month}-${day.solar.year}.png`;
      const file = new File([blob], fileName, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Lịch ngày ${day.solar.day}/${day.solar.month}/${day.solar.year}`,
          text: quote.text
        });
        setShareMsg(null);
        return;
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      setShareMsg('Đã tải ảnh tờ lịch về máy!');
      setTimeout(() => setShareMsg(null), 2500);
    } catch {
      setShareMsg(null);
    }
  };

  const goodHours = day.hoangDaoHours.filter((h) => h.isGood);

  return (
    <div className="space-y-4">
      {/* Tear-off Daily Calendar Card (Swipe left/right) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="card-surface rounded-3xl overflow-hidden shadow-md select-none"
      >
        <div className="accent-header px-4 py-3.5 flex items-center justify-between">
          <button
            type="button"
            aria-label="Ngày trước"
            onClick={() => onSelectDate(addDaysToSolar(selectedDate, -1))}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center">
            <div className="text-xs font-semibold tracking-wider uppercase text-[var(--accent-text)]">
              Tháng {day.solar.month} năm {day.solar.year}
            </div>
            <div className="text-base font-bold mt-0.5">{day.weekdayLabel}</div>
          </div>

          <button
            type="button"
            aria-label="Ngày sau"
            onClick={() => onSelectDate(addDaysToSolar(selectedDate, 1))}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            {!isToday && (
              <button
                type="button"
                onClick={() => onSelectDate(getTodaySolar())}
                className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full card-alt text-accent"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Về hôm nay
              </button>
            )}
            <span
              className="text-xs font-bold px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: day.monthStatus === 'Hoàng đạo' ? 'var(--good-bg)' : 'var(--warn-bg)',
                color: day.monthStatus === 'Hoàng đạo' ? 'var(--good)' : 'var(--warn)'
              }}
            >
              ● {day.monthStatus} ({day.score}/100)
            </span>
          </div>

          <div
            className={`text-[6.2rem] font-extrabold leading-none tracking-tight my-1 ${
              day.weekday === 0 ? 'text-accent' : ''
            }`}
          >
            {day.solar.day}
          </div>

          {/* Holidays / Events pills */}
          {(day.holidays.length > 0 || eventsForDay.length > 0) && (
            <div className="flex flex-wrap justify-center gap-1.5 my-2">
              {day.holidays.map((h) => (
                <span
                  key={h.name}
                  className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200"
                >
                  ★ {h.name}
                </span>
              ))}
              {eventsForDay.map((ev) => (
                <span
                  key={ev.id}
                  className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900"
                >
                  ⏰ {ev.title}
                </span>
              ))}
            </div>
          )}

          {/* Lunar Date Summary Box */}
          <div className="mt-3 rounded-2xl card-alt p-3.5 grid grid-cols-3 gap-2 items-center">
            <div className="text-left">
              <div className="text-[11px] text-muted">Can Chi</div>
              <div className="text-xs font-bold mt-0.5 leading-snug">
                Năm {day.yearCanChi.text}
                <br />
                Tháng {day.monthCanChi.text}
              </div>
            </div>

            <div className="text-center border-x border-theme px-1">
              <div className="text-[11px] text-muted uppercase font-semibold">Âm lịch</div>
              <div className="text-3xl font-extrabold text-accent leading-tight">
                {day.lunar.day}
              </div>
              <div className="text-xs font-semibold">
                Tháng {day.lunar.month}
                {day.lunar.leap ? ' (N)' : ''}
              </div>
            </div>

            <div className="text-right">
              <div className="text-[11px] text-muted">Ngày / Tiết</div>
              <div className="text-xs font-bold mt-0.5 leading-snug">
                {day.dayCanChi.text}
                <br />
                <span className="text-accent">{day.tietKhi}</span>
              </div>
            </div>
          </div>

          {/* Daily quote */}
          <div className="mt-3.5 px-2">
            <p className="font-serif italic text-sm leading-relaxed">“{quote.text}”</p>
            <p className="text-[11px] text-muted font-medium mt-1">— {quote.author}</p>
          </div>

          {/* Share button & hint */}
          <div className="mt-3 pt-3 border-t border-theme flex items-center justify-between">
            <span className="text-[11px] text-muted">Vuốt trái / phải để lật tờ lịch</span>
            <button
              type="button"
              onClick={handleShareImage}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:opacity-80"
            >
              <Share2 className="w-4 h-4" /> Chia sẻ ảnh
            </button>
          </div>
          {shareMsg && <p className="text-xs text-accent font-medium mt-1">{shareMsg}</p>}
        </div>
      </div>

      {/* Personalized day check against user's profile */}
      {defaultProfile && profileMatch && (
        <div
          className="rounded-2xl p-3.5 border flex items-start gap-2.5"
          style={{
            backgroundColor:
              profileMatch.status === 'Hợp'
                ? 'var(--good-bg)'
                : profileMatch.status === 'Xung'
                ? 'var(--bad-bg)'
                : 'var(--warn-bg)',
            borderColor: 'var(--border)'
          }}
        >
          <Sparkles className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <div className="font-bold">
              Hôm nay với {defaultProfile.name} ({defaultProfile.birthYear}): {profileMatch.status}
            </div>
            <div className="opacity-90 mt-0.5">{profileMatch.summary}</div>
          </div>
        </div>
      )}

      {/* Auspicious hours */}
      <div className="card-surface rounded-2xl p-4">
        <h3 className="text-sm font-bold flex items-center gap-1.5 mb-2.5">
          <Clock className="w-4 h-4 text-accent" /> Giờ Hoàng Đạo trong ngày
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {goodHours.map((h) => (
            <div key={h.chiIndex} className="rounded-xl p-2 card-alt text-center">
              <div className="text-xs font-bold text-accent">Giờ {h.chi}</div>
              <div className="text-[11px] font-medium">{h.range}</div>
              <div className="text-[10px] text-muted">{h.star}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Trực, 28 Sao, Nạp âm */}
      <div className="card-surface rounded-2xl p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold">
              Trực {day.truc.name}{' '}
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full ml-1"
                style={{
                  backgroundColor:
                    day.truc.rating === 'tốt'
                      ? 'var(--good-bg)'
                      : day.truc.rating === 'xấu'
                      ? 'var(--bad-bg)'
                      : 'var(--warn-bg)',
                  color:
                    day.truc.rating === 'tốt'
                      ? 'var(--good)'
                      : day.truc.rating === 'xấu'
                      ? 'var(--bad)'
                      : 'var(--warn)'
                }}
              >
                {day.truc.rating}
              </span>
            </h3>
            <p className="text-xs text-muted mt-1">{day.truc.summary}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--good-bg)' }}>
            <div className="font-bold mb-1" style={{ color: 'var(--good)' }}>
              ✓ Nên làm
            </div>
            <div className="leading-relaxed">{day.truc.goodFor.join(', ')}</div>
          </div>
          <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--bad-bg)' }}>
            <div className="font-bold mb-1" style={{ color: 'var(--bad)' }}>
              ✕ Kiêng kỵ
            </div>
            <div className="leading-relaxed">{day.truc.avoidFor.join(', ')}</div>
          </div>
        </div>

        <div className="pt-2 border-t border-theme text-xs space-y-1.5">
          <div>
            <span className="text-muted">Nhị thập bát tú: </span>
            <span className="font-semibold">
              Sao {day.batTu.fullName} ({day.batTu.rating})
            </span>
            <span className="text-muted"> — {day.batTu.meaning}</span>
          </div>
          <div>
            <span className="text-muted">Ngũ hành nạp âm ngày: </span>
            <span className="font-semibold">
              {day.dayNapAm.name} ({day.dayNapAm.element})
            </span>
          </div>
        </div>
      </div>

      {/* Departure directions & Conflicting ages */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card-surface rounded-2xl p-3.5">
          <h4 className="text-xs font-bold flex items-center gap-1 mb-2">
            <Compass className="w-4 h-4 text-accent" /> Hướng xuất hành
          </h4>
          <div className="text-xs space-y-1">
            <div>
              <span className="text-muted">Hỷ Thần:</span> <b>{day.directions.hyThan}</b>
            </div>
            <div>
              <span className="text-muted">Tài Thần:</span> <b>{day.directions.taiThan}</b>
            </div>
            <div>
              <span className="text-muted">Hạc Thần:</span> <b>{day.directions.hacThan}</b>
            </div>
          </div>
        </div>

        <div className="card-surface rounded-2xl p-3.5">
          <h4 className="text-xs font-bold flex items-center gap-1 mb-2">
            <ShieldAlert className="w-4 h-4 text-accent" /> Tuổi xung ngày
          </h4>
          <div className="text-xs space-y-1">
            {day.conflictingAges.map((age) => (
              <div key={age} className="font-semibold">
                • {age}
              </div>
            ))}
            <div className="text-[11px] text-muted pt-0.5">Nên cẩn trọng việc lớn</div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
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
import { getCanChiOfHour } from '../core/canchi.ts';
import { checkDayWithBirthYear } from '../core/fengshui.ts';
import { addDaysToSolar, getTodaySolar, isSameSolarDate } from '../core/lunar.ts';
import { generateCalendarCardBlob } from '../core/shareCard.ts';
import type {
  DaySummary,
  LunarEvent,
  SolarDate,
  UserProfile,
  WallpaperMode
} from '../core/types.ts';
import { getQuoteForJD } from '../data/quotes.ts';

interface TodayViewProps {
  selectedDate: SolarDate;
  day: DaySummary;
  onSelectDate: (date: SolarDate) => void;
  defaultProfile?: UserProfile;
  eventsForDay: LunarEvent[];
  wallpaper: WallpaperMode;
  onOpenMonth: () => void;
  onOpenEvents: () => void;
  onOpenHolidays: () => void;
}

const WALLPAPER_STYLES: Record<WallpaperMode, React.CSSProperties> = {
  sakura: {
    backgroundImage:
      'linear-gradient(180deg, rgba(255,245,250,0.22) 0%, rgba(255,240,246,0.12) 65%, rgba(255,255,255,0.58) 100%), url("/bg-sakura.jpg"), linear-gradient(160deg, #fce7f3 0%, #f5d0fe 45%, #e0e7ff 100%)',
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  },
  bamboo: {
    backgroundImage:
      'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.75) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(167,243,208,0.5) 0%, transparent 50%), linear-gradient(165deg, #ecfdf5 0%, #a7f3d0 50%, #6ee7b7 100%)'
  },
  sunset: {
    backgroundImage:
      'radial-gradient(circle at 70% 18%, rgba(254,240,138,0.7) 0%, transparent 42%), linear-gradient(170deg, #fff7ed 0%, #fed7aa 48%, #fda4af 100%)'
  },
  night: {
    backgroundImage:
      'radial-gradient(circle at 75% 18%, rgba(254,249,195,0.25) 0%, transparent 32%), linear-gradient(170deg, #0f172a 0%, #1e293b 55%, #312e81 100%)'
  }
};

export function TodayView({
  selectedDate,
  day,
  onSelectDate,
  defaultProfile,
  eventsForDay,
  wallpaper,
  onOpenMonth,
  onOpenEvents,
  onOpenHolidays
}: TodayViewProps) {
  const touchStartX = useRef<number | null>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  const quote = getQuoteForJD(day.lunar.jd);
  const isToday = isSameSolarDate(selectedDate, getTodaySolar());
  const isDarkBg = wallpaper === 'night';

  const currentHourChi = Math.floor(((now.getHours() + 1) % 24) / 2);
  const currentHourCanChi = getCanChiOfHour(day.dayCanChi.canIndex, currentHourChi);
  const clockStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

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
  const subtitleText =
    day.holidays[0]?.name ??
    eventsForDay[0]?.title ??
    `Tiết ${day.tietKhi} • Ngày ${day.monthStatus}`;

  return (
    <div className="space-y-4">
      {/* FULL-BLEED SCENIC HERO CALENDAR (Matches Screenshot 1) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative overflow-hidden shadow-sm select-none -mx-3.5 -mt-3.5 flex flex-col justify-between"
        style={{
          ...WALLPAPER_STYLES[wallpaper],
          minHeight: 'calc(100svh - 86px)'
        }}
      >
        {/* Top 3 pill buttons */}
        <div className="flex items-center justify-between gap-2 px-3.5 pt-4">
          <button
            type="button"
            onClick={onOpenHolidays}
            className="bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-bold px-4 py-1.5 rounded-full shadow-sm active:scale-95 transition-transform"
          >
            Lễ hội
          </button>

          <button
            type="button"
            onClick={onOpenMonth}
            className="bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-bold px-5 py-1.5 rounded-full shadow-sm active:scale-95 transition-transform"
          >
            Tháng {day.solar.month} - {day.solar.year}
          </button>

          <button
            type="button"
            onClick={onOpenEvents}
            className="bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-bold px-4 py-1.5 rounded-full shadow-sm active:scale-95 transition-transform"
          >
            Sự kiện
          </button>
        </div>

        {/* Center hero day number + arrows */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-4 relative">
          <button
            type="button"
            aria-label="Ngày trước"
            onClick={() => onSelectDate(addDaysToSolar(selectedDate, -1))}
            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/50 text-slate-700 hover:bg-white/80"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Ngày sau"
            onClick={() => onSelectDate(addDaysToSolar(selectedDate, 1))}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/50 text-slate-700 hover:bg-white/80"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            className="font-extrabold leading-none tracking-tight select-none"
            style={{
              fontSize: 'clamp(6.8rem, 29vw, 8.8rem)',
              color: day.weekday === 0 ? '#DC2626' : isDarkBg ? '#FDE68A' : '#1D4ED8',
              textShadow: isDarkBg
                ? '0 4px 20px rgba(0,0,0,0.45)'
                : '0 2px 0 #ffffff, 2px 0 0 #ffffff, -2px 0 0 #ffffff, 0 -2px 0 #ffffff, 0 8px 22px rgba(30, 58, 138, 0.22)'
            }}
          >
            {day.solar.day}
          </div>

          <div
            className="text-2xl sm:text-3xl font-extrabold tracking-widest uppercase mt-1"
            style={{
              color: day.weekday === 0 ? '#DC2626' : isDarkBg ? '#FFFFFF' : '#1D4ED8',
              textShadow: isDarkBg ? '0 2px 10px rgba(0,0,0,0.4)' : '0 1px 8px rgba(255,255,255,0.9)'
            }}
          >
            {day.weekdayLabel}
          </div>

          <div
            className="mt-2 text-sm font-bold text-center px-3 py-1 rounded-full"
            style={{
              color: isDarkBg ? '#F8FAFC' : '#1E293B',
              backgroundColor: isDarkBg ? 'rgba(15,23,42,0.45)' : 'rgba(255,255,255,0.62)'
            }}
          >
            {subtitleText}
          </div>

          {!isToday && (
            <button
              type="button"
              onClick={() => onSelectDate(getTodaySolar())}
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-white/90 text-[#DC2626] shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Về hôm nay
            </button>
          )}
        </div>

        {/* Frosted glass quote card */}
        <div className="px-4 mb-3">
          <div
            className="rounded-2xl px-4 py-3 text-white shadow-sm"
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.42)',
              backdropFilter: 'blur(6px)'
            }}
          >
            <p className="text-[13px] font-medium leading-relaxed text-center font-serif">
              {quote.text}
            </p>
            <p className="text-[11px] text-white/90 font-semibold text-right mt-1.5">
              {quote.author}
            </p>
          </div>
        </div>

        {/* Bottom crisp 3-column summary strip (Giờ | Âm lịch | Chi tiết) */}
        <div className="bg-white/95 backdrop-blur-md border-t border-white/60 grid grid-cols-3 divide-x divide-slate-200 px-2 pt-3 pb-7 text-slate-800">
          <div className="text-center px-1 flex flex-col justify-center">
            <div className="text-xs font-bold text-[#1D4ED8] mb-1">Giờ</div>
            <div className="text-xl font-extrabold leading-tight tabular-nums">{clockStr}</div>
            <div className="text-xs font-semibold text-slate-600 mt-0.5">{currentHourCanChi.text}</div>
          </div>

          <div className="text-center px-1 flex flex-col justify-center">
            <div className="text-xs font-bold text-[#1D4ED8] mb-0.5">
              Tháng {day.lunar.month}
              {day.lunar.leap ? ' (N)' : ''}
            </div>
            <div className="text-4xl font-extrabold leading-none text-[#1D4ED8]">
              {day.lunar.day}
            </div>
          </div>

          <div className="text-center px-1.5 flex flex-col justify-center">
            <div className="text-xs font-bold text-[#1D4ED8] mb-1">Chi tiết</div>
            <div className="text-[11px] font-semibold leading-snug text-slate-700">
              Ngày {day.dayCanChi.text}
              <br />
              Tháng {day.monthCanChi.text}
              <br />
              Năm {day.yearCanChi.text}
            </div>
          </div>
        </div>
      </div>

      {/* SCROLL BELOW FOR RICH DAY DETAILS */}
      <div className="flex items-center justify-between pt-1">
        <span
          className="text-xs font-bold px-3 py-1 rounded-full"
          style={{
            backgroundColor: day.monthStatus === 'Hoàng đạo' ? 'var(--good-bg)' : 'var(--warn-bg)',
            color: day.monthStatus === 'Hoàng đạo' ? 'var(--good)' : 'var(--warn)'
          }}
        >
          ● Ngày {day.monthStatus} ({day.score}/100)
        </span>
        <button
          type="button"
          onClick={handleShareImage}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full card-surface text-accent shadow-sm"
        >
          <Share2 className="w-3.5 h-3.5" /> Chia sẻ ảnh
        </button>
      </div>
      {shareMsg && <p className="text-xs text-accent font-semibold text-right">{shareMsg}</p>}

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

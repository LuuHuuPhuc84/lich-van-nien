import { BookOpen, CalendarDays, Home, Sparkles, Compass } from 'lucide-react';

export type TabKey = 'prayers' | 'fortune' | 'today' | 'month' | 'explore';

interface BottomNavProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

export function BottomNav({ active, onChange }: BottomNavProps) {
  const itemCls = (key: TabKey) =>
    `flex flex-col items-center justify-center pt-2 pb-1.5 transition-colors ${
      active === key ? 'text-[#E11D48] font-bold' : 'text-slate-500 hover:text-slate-700'
    }`;

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed bottom-0 left-0 right-0 z-40 pb-safe pointer-events-none"
    >
      <div className="max-w-lg mx-auto relative pointer-events-auto">
        {/* White curved dock background */}
        <div
          className="grid grid-cols-5 items-end px-2 pt-1 pb-1.5 rounded-t-3xl border-t"
          style={{
            backgroundColor: 'var(--nav-bg)',
            borderColor: 'var(--border)',
            boxShadow: '0 -6px 24px rgba(15, 23, 42, 0.08)'
          }}
        >
          <button type="button" onClick={() => onChange('prayers')} className={itemCls('prayers')}>
            <BookOpen className="w-5 h-5 mb-0.5" strokeWidth={active === 'prayers' ? 2.4 : 1.8} />
            <span className="text-[11px] leading-tight">Văn Khấn</span>
          </button>

          <button type="button" onClick={() => onChange('fortune')} className={itemCls('fortune')}>
            <Sparkles className="w-5 h-5 mb-0.5" strokeWidth={active === 'fortune' ? 2.4 : 1.8} />
            <span className="text-[11px] leading-tight">Xin Xăm</span>
          </button>

          {/* Center spacer for floating Home button */}
          <div className="flex flex-col items-center justify-end relative h-12">
            <button
              type="button"
              aria-label="Trang chủ Hôm nay"
              onClick={() => onChange('today')}
              className={`absolute -top-6 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 ${
                active === 'today'
                  ? 'bg-gradient-to-br from-[#EF4444] to-[#DC2626] ring-4 ring-white'
                  : 'bg-gradient-to-br from-[#F05252] to-[#E02424] ring-4 ring-white/90'
              }`}
              style={{
                boxShadow: '0 8px 20px rgba(220, 38, 38, 0.38)'
              }}
            >
              <Home className="w-6 h-6 text-white" strokeWidth={2.5} />
            </button>
          </div>

          <button type="button" onClick={() => onChange('month')} className={itemCls('month')}>
            <CalendarDays className="w-5 h-5 mb-0.5" strokeWidth={active === 'month' ? 2.4 : 1.8} />
            <span className="text-[11px] leading-tight">Lịch Tháng</span>
          </button>

          <button type="button" onClick={() => onChange('explore')} className={itemCls('explore')}>
            <Compass className="w-5 h-5 mb-0.5" strokeWidth={active === 'explore' ? 2.4 : 1.8} />
            <span className="text-[11px] leading-tight">Khám Phá</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

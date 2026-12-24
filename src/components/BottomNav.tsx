import { ArrowLeftRight, BookOpen, CalendarDays, CalendarHeart, Compass } from 'lucide-react';

export type TabKey = 'today' | 'month' | 'convert' | 'fengshui' | 'utilities';

interface BottomNavProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

const ITEMS: { key: TabKey; label: string; icon: typeof CalendarHeart }[] = [
  { key: 'today', label: 'Hôm nay', icon: CalendarHeart },
  { key: 'month', label: 'Tháng', icon: CalendarDays },
  { key: 'convert', label: 'Đổi ngày', icon: ArrowLeftRight },
  { key: 'fengshui', label: 'Phong thủy', icon: Compass },
  { key: 'utilities', label: 'Tiện ích', icon: BookOpen }
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed bottom-0 left-0 right-0 z-40 card-surface border-t pb-safe"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onChange(item.key)}
              className={`flex flex-col items-center justify-center py-2.5 px-1 transition-colors ${
                isActive ? 'text-accent font-semibold' : 'text-muted hover:opacity-80'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" strokeWidth={isActive ? 2.4 : 1.9} />
              <span className="text-[11px] leading-tight truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

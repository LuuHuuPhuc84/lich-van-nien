import { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowLeftRight,
  Bell,
  Compass,
  HeartHandshake,
  Home,
  LayoutGrid,
  Palette,
  Settings,
  Star,
  Users
} from 'lucide-react';
import type { AppSettings, BackupPayload, LunarEvent, SolarDate, UserProfile } from '../core/types.ts';
import { ConverterView } from './ConverterView.tsx';
import { FengShuiView } from './FengShuiView.tsx';
import { UtilitiesView } from './UtilitiesView.tsx';

type ExploreRoute =
  | 'menu'
  | 'converter'
  | 'fengshui'
  | 'events'
  | 'settings';

interface ExploreViewProps {
  profiles: UserProfile[];
  events: LunarEvent[];
  settings: AppSettings;
  onAddProfile: (p: UserProfile) => void;
  onDeleteProfile: (id: string) => void;
  onSetDefaultProfile: (id: string) => void;
  onAddEvent: (ev: LunarEvent) => void;
  onDeleteEvent: (id: string) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRestoreAll: (payload: BackupPayload) => void;
  onJumpToDate: (date: SolarDate) => void;
  initialRoute?: ExploreRoute;
}

interface MenuCardItem {
  key: string;
  title: string;
  subtitle: string;
  gradient: string;
  iconBg: string;
  icon: typeof HeartHandshake;
  badge?: string;
  onClick: () => void;
}

export function ExploreView({
  profiles,
  events,
  settings,
  onAddProfile,
  onDeleteProfile,
  onSetDefaultProfile,
  onAddEvent,
  onDeleteEvent,
  onUpdateSettings,
  onRestoreAll,
  onJumpToDate,
  initialRoute = 'menu'
}: ExploreViewProps) {
  const [route, setRoute] = useState<ExploreRoute>(initialRoute);

  const cards: MenuCardItem[] = [
    {
      key: 'compat',
      title: 'Hợp tuổi & Mệnh',
      subtitle: 'Xem tương hợp Nạp Âm, Thiên Can, Địa Chi 60 Hoa Giáp',
      gradient: 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 55%, #EA580C 100%)',
      iconBg: 'rgba(255,255,255,0.28)',
      icon: HeartHandshake,
      onClick: () => setRoute('fengshui')
    },
    {
      key: 'house',
      title: 'Xem tuổi làm nhà',
      subtitle: 'Kiểm tra Tam Tai – Kim Lâu – Hoang Ốc chính xác',
      gradient: 'linear-gradient(135deg, #FB7185 0%, #F43F5E 55%, #E11D48 100%)',
      iconBg: 'rgba(255,255,255,0.28)',
      icon: Home,
      onClick: () => setRoute('fengshui')
    },
    {
      key: 'compass',
      title: 'Cung Phi & La bàn',
      subtitle: 'Bát trạch 8 hướng tốt xấu + la bàn cảm biến trực tiếp',
      gradient: 'linear-gradient(135deg, #C084FC 0%, #9333EA 60%, #7E22CE 100%)',
      iconBg: 'rgba(255,255,255,0.28)',
      icon: Compass,
      badge: 'MỚI',
      onClick: () => setRoute('fengshui')
    },
    {
      key: 'theme',
      title: 'Thay đổi giao diện',
      subtitle: 'Hình nền hoa đào, trúc xanh, hoàng hôn, dark mode, chữ to',
      gradient: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 55%, #2563EB 100%)',
      iconBg: 'rgba(255,255,255,0.28)',
      icon: Palette,
      badge: 'ĐẸP',
      onClick: () => setRoute('settings')
    },
    {
      key: 'converter',
      title: 'Đổi ngày Âm – Dương',
      subtitle: 'Chuyển đổi tháng nhuận, tính khoảng cách & đếm ngược Tết',
      gradient: 'linear-gradient(135deg, #22D3EE 0%, #06B6D4 55%, #0284C7 100%)',
      iconBg: 'rgba(255,255,255,0.28)',
      icon: ArrowLeftRight,
      onClick: () => setRoute('converter')
    },
    {
      key: 'widget',
      title: 'Thêm Widget màn hình',
      subtitle: 'Ghim tờ lịch Dương – Âm trực tiếp ra màn hình chính Android',
      gradient: 'linear-gradient(135deg, #34D399 0%, #10B981 55%, #059669 100%)',
      iconBg: 'rgba(255,255,255,0.28)',
      icon: LayoutGrid,
      onClick: () => setRoute('settings')
    },
    {
      key: 'events',
      title: 'Sự kiện & Giỗ chạp ÂL',
      subtitle: 'Lặp lại hằng năm theo lịch âm, nhắc Rằm & Mùng 1',
      gradient: 'linear-gradient(135deg, #4ADE80 0%, #22C55E 60%, #16A34A 100%)',
      iconBg: 'rgba(255,255,255,0.28)',
      icon: Bell,
      onClick: () => setRoute('events')
    },
    {
      key: 'star-bio',
      title: 'Sao hạn & Nhịp sinh học',
      subtitle: 'Cửu Diệu tinh quân theo tuổi mụ & biểu đồ sóng sinh học',
      gradient: 'linear-gradient(135deg, #F472B6 0%, #EC4899 55%, #DB2777 100%)',
      iconBg: 'rgba(255,255,255,0.28)',
      icon: Activity,
      onClick: () => setRoute('fengshui')
    },
    {
      key: 'profiles',
      title: 'Hồ sơ cá nhân & người thân',
      subtitle: 'Lưu tuổi mặc định để tự động báo hợp/xung trên tờ lịch',
      gradient: 'linear-gradient(135deg, #818CF8 0%, #6366F1 60%, #4F46E5 100%)',
      iconBg: 'rgba(255,255,255,0.28)',
      icon: Users,
      onClick: () => setRoute('fengshui')
    }
  ];

  const routeTitle: Record<ExploreRoute, string> = {
    menu: 'Khám Phá',
    converter: 'Đổi ngày Âm – Dương',
    fengshui: 'Phong thủy & Tử vi',
    events: 'Sự kiện & Nhắc giỗ',
    settings: 'Giao diện, Widget & Sao lưu'
  };

  return (
    <div className="space-y-3 -mx-3.5 -mt-3.5">
      {/* Red top bar matching Screenshot 2 */}
      <div className="accent-header px-4 py-3.5 flex items-center justify-between shadow-sm sticky top-0 z-20">
        {route === 'menu' ? (
          <span className="w-8" />
        ) : (
          <button
            type="button"
            onClick={() => setRoute('menu')}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25"
            aria-label="Quay lại"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <h2 className="text-base font-extrabold text-amber-200 tracking-wide">
          {routeTitle[route]}
        </h2>

        <button
          type="button"
          onClick={() => setRoute('settings')}
          aria-label="Cài đặt"
          className="p-1.5 rounded-full bg-white/15 hover:bg-white/25"
        >
          <Settings className="w-5 h-5 text-amber-200" />
        </button>
      </div>

      {/* Main content */}
      <div className="px-3.5 pb-4">
        {route === 'menu' && (
          <div className="space-y-3 pt-1">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={card.onClick}
                  className="relative w-full text-left rounded-2xl p-4 flex items-center gap-3.5 text-white shadow-md active:scale-[0.99] transition-transform overflow-hidden"
                  style={{ background: card.gradient }}
                >
                  {card.badge && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-0.5 text-[10px] font-extrabold bg-amber-300 text-amber-950 px-2 py-0.5 rounded-full shadow-sm">
                      <Star className="w-2.5 h-2.5 fill-amber-950" /> {card.badge}
                    </span>
                  )}
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: card.iconBg }}
                  >
                    <Icon className="w-6 h-6 text-white" strokeWidth={2.2} />
                  </div>
                  <div className="min-w-0 pr-6">
                    <div className="text-[15px] font-extrabold leading-tight drop-shadow-sm">
                      {card.title}
                    </div>
                    <div className="text-xs text-white/95 leading-snug mt-0.5">
                      {card.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {route === 'converter' && <ConverterView onJumpToDate={onJumpToDate} />}

        {route === 'fengshui' && (
          <FengShuiView
            profiles={profiles}
            defaultProfileId={settings.defaultProfileId}
            onAddProfile={onAddProfile}
            onDeleteProfile={onDeleteProfile}
            onSetDefaultProfile={onSetDefaultProfile}
          />
        )}

        {route === 'events' && (
          <UtilitiesView
            events={events}
            settings={settings}
            onAddEvent={onAddEvent}
            onDeleteEvent={onDeleteEvent}
            onUpdateSettings={onUpdateSettings}
            onRestoreAll={onRestoreAll}
            initialSection="events"
          />
        )}

        {route === 'settings' && (
          <UtilitiesView
            events={events}
            settings={settings}
            onAddEvent={onAddEvent}
            onDeleteEvent={onDeleteEvent}
            onUpdateSettings={onUpdateSettings}
            onRestoreAll={onRestoreAll}
            initialSection="settings"
          />
        )}
      </div>
    </div>
  );
}

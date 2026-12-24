import { useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  Download,
  LayoutGrid,
  Palette,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload
} from 'lucide-react';
import { getDaySummary } from '../core/dayDetails.ts';
import { getTodaySolar } from '../core/lunar.ts';
import { refreshHomeWidgets, requestAddHomeWidget } from '../core/nativeWidget.ts';
import { createBackupPayload, restoreFromBackup } from '../core/storage.ts';
import type { AppSettings, BackupPayload, LunarEvent, ThemeMode, WallpaperMode } from '../core/types.ts';
import { PRAYERS } from '../data/prayers.ts';

interface UtilitiesViewProps {
  events: LunarEvent[];
  settings: AppSettings;
  onAddEvent: (ev: LunarEvent) => void;
  onDeleteEvent: (id: string) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRestoreAll: (payload: BackupPayload) => void;
  initialSection?: 'events' | 'prayers' | 'settings';
}

export function UtilitiesView({
  events,
  settings,
  onAddEvent,
  onDeleteEvent,
  onUpdateSettings,
  onRestoreAll,
  initialSection = 'events'
}: UtilitiesViewProps) {
  const [section, setSection] = useState<'events' | 'prayers' | 'settings'>(initialSection);

  // Event form state
  const [title, setTitle] = useState('');
  const [day, setDay] = useState(15);
  const [month, setMonth] = useState(7);
  const [calendar, setCalendar] = useState<'lunar' | 'solar'>('lunar');
  const [repeatYearly, setRepeatYearly] = useState(true);
  const [note, setNote] = useState('');

  // Prayers search & modal
  const [query, setQuery] = useState('');
  const [openPrayerId, setOpenPrayerId] = useState<string | null>(null);
  const [prayerFontScale, setPrayerFontScale] = useState(1);

  // Backup & widget status
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [widgetMsg, setWidgetMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const todaySummary = useMemo(() => getDaySummary(getTodaySolar()), []);

  const filteredPrayers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRAYERS;
    return PRAYERS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
    );
  }, [query]);

  const activePrayer = PRAYERS.find((p) => p.id === openPrayerId) ?? null;

  const handleSubmitEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({
      id: `evt-${Date.now()}`,
      title: title.trim(),
      day: Math.max(1, Math.min(31, Number(day) || 1)),
      month: Math.max(1, Math.min(12, Number(month) || 1)),
      calendar,
      repeatYearly,
      remindDaysBefore: 1,
      note: note.trim() || undefined
    });
    setTitle('');
    setNote('');
  };

  const handleRequestNotifications = async () => {
    if (!('Notification' in window)) {
      setBackupMsg('Trình duyệt này chưa hỗ trợ thông báo.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      onUpdateSettings({ notificationsEnabled: true });
      new Notification('Lịch Vạn Niên Việt', {
        body: 'Đã bật nhắc nhở ngày Rằm, Mùng 1 và sự kiện âm lịch.'
      });
    } else {
      onUpdateSettings({ notificationsEnabled: false });
    }
  };

  const handleExport = () => {
    const payload = createBackupPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lich-van-nien-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Đã tải file sao lưu JSON về máy.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = restoreFromBackup(text);
    setBackupMsg(res.message);
    if (res.ok && res.data) {
      onRestoreAll(res.data);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl card-alt">
        {[
          { key: 'events' as const, label: 'Sự kiện ÂL', icon: Bell },
          { key: 'prayers' as const, label: 'Văn khấn', icon: BookOpen },
          { key: 'settings' as const, label: 'Cài đặt', icon: Palette }
        ].map((t) => {
          const Icon = t.icon;
          const active = section === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setSection(t.key)}
              className={`py-2 px-1 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-colors ${
                active ? 'bg-[var(--accent)] text-white shadow-sm' : 'text-muted'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Events / Lunar Reminders */}
      {section === 'events' && (
        <div className="space-y-4">
          <form onSubmit={handleSubmitEvent} className="card-surface rounded-3xl p-4 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-accent" /> Thêm sự kiện / Ngày giỗ Âm lịch
            </h3>
            <input
              type="text"
              placeholder="Tên sự kiện (vd: Giỗ ông nội, Sinh nhật mẹ...)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-theme card-surface px-3 py-2 text-xs font-semibold"
              required
            />
            <div className="grid grid-cols-3 gap-2">
              <label className="block">
                <span className="text-[11px] text-muted">Ngày</span>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-theme card-surface px-2.5 py-1.5 text-xs font-bold"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-muted">Tháng</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-theme card-surface px-2.5 py-1.5 text-xs font-bold"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-muted">Loại lịch</span>
                <select
                  value={calendar}
                  onChange={(e) => setCalendar(e.target.value as 'lunar' | 'solar')}
                  className="mt-1 w-full rounded-xl border border-theme card-surface px-2 py-1.5 text-xs font-bold"
                >
                  <option value="lunar">Âm lịch</option>
                  <option value="solar">Dương lịch</option>
                </select>
              </label>
            </div>
            <input
              type="text"
              placeholder="Ghi chú thêm (tùy chọn)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-theme card-surface px-3 py-2 text-xs"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={repeatYearly}
                  onChange={(e) => setRepeatYearly(e.target.checked)}
                  className="accent-[var(--accent)] w-4 h-4"
                />
                Lặp lại hằng năm
              </label>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
              >
                Lưu sự kiện
              </button>
            </div>
          </form>

          <div className="card-surface rounded-2xl p-4 space-y-2">
            <h4 className="text-xs font-bold text-muted uppercase">
              Danh sách sự kiện ({events.length})
            </h4>
            {events.length === 0 ? (
              <p className="text-xs text-muted py-2">Chưa có sự kiện nào.</p>
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl p-3 card-alt flex items-start justify-between gap-2"
                >
                  <div className="text-xs">
                    <div className="font-bold">{ev.title}</div>
                    <div className="text-[11px] text-accent font-semibold mt-0.5">
                      {ev.day}/{ev.month} ({ev.calendar === 'lunar' ? 'Âm lịch' : 'Dương lịch'})
                      {ev.repeatYearly ? ' • Lặp hằng năm' : ''}
                    </div>
                    {ev.note && <div className="text-[11px] text-muted mt-0.5">{ev.note}</div>}
                  </div>
                  <button
                    type="button"
                    aria-label="Xóa sự kiện"
                    onClick={() => onDeleteEvent(ev.id)}
                    className="p-1.5 text-rose-600 hover:opacity-75"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Prayers */}
      {section === 'prayers' && (
        <div className="space-y-3">
          {!activePrayer ? (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Tìm bài văn khấn (rằm, giỗ, khai trương...)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full rounded-2xl border border-theme card-surface pl-9 pr-3 py-2.5 text-xs"
                />
              </div>

              <div className="space-y-2">
                {filteredPrayers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setOpenPrayerId(p.id)}
                    className="w-full text-left card-surface rounded-2xl p-3.5 hover:bg-[var(--surface-alt)] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{p.title}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full card-alt text-accent shrink-0">
                        {p.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted mt-1">{p.summary}</p>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="card-surface rounded-3xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setOpenPrayerId(null)}
                  className="text-xs font-bold text-accent"
                >
                  ← Quay lại danh sách
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPrayerFontScale((s) => Math.max(0.85, s - 0.15))}
                    className="px-2 py-1 rounded-lg card-alt text-xs font-bold"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrayerFontScale((s) => Math.min(1.6, s + 0.15))}
                    className="px-2 py-1 rounded-lg card-alt text-xs font-bold"
                  >
                    A+
                  </button>
                </div>
              </div>
              <h3 className="text-base font-bold text-accent">{activePrayer.title}</h3>
              <div
                className="font-serif whitespace-pre-line leading-relaxed pt-1"
                style={{ fontSize: `${prayerFontScale * 0.92}rem` }}
              >
                {activePrayer.content}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Settings & Backup */}
      {section === 'settings' && (
        <div className="space-y-4">
          <div className="card-surface rounded-3xl p-4 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-accent" /> Giao diện & Hiển thị
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'classic', label: 'Cổ điển', desc: 'Đỏ – Kem' },
                  { id: 'modern', label: 'Hiện đại', desc: 'Xanh ngọc' },
                  { id: 'dark', label: 'Tối', desc: 'Ban đêm' }
                ] as { id: ThemeMode; label: string; desc: string }[]
              ).map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: th.id })}
                  className={`rounded-2xl p-3 border text-center transition-all ${
                    settings.theme === th.id
                      ? 'border-[var(--accent)] bg-[var(--surface-alt)] font-bold'
                      : 'border-theme'
                  }`}
                >
                  <div className="text-xs font-bold">{th.label}</div>
                  <div className="text-[10px] text-muted">{th.desc}</div>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-theme space-y-2">
              <div className="text-xs font-bold">Hình nền tờ lịch (Trang chủ)</div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'sakura', label: 'Hoa đào xuân', swatch: 'linear-gradient(135deg,#fce7f3,#f472b6)' },
                    { id: 'bamboo', label: 'Trúc xanh dịu', swatch: 'linear-gradient(135deg,#ecfdf5,#34d399)' },
                    { id: 'sunset', label: 'Hoàng hôn ấm', swatch: 'linear-gradient(135deg,#fff7ed,#fb923c)' },
                    { id: 'night', label: 'Đêm trăng', swatch: 'linear-gradient(135deg,#0f172a,#312e81)' }
                  ] as { id: WallpaperMode; label: string; swatch: string }[]
                ).map((wp) => (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => onUpdateSettings({ wallpaper: wp.id })}
                    className={`flex items-center gap-2 rounded-xl p-2 border text-left transition-all ${
                      settings.wallpaper === wp.id
                        ? 'border-[var(--accent)] bg-[var(--surface-alt)] font-bold'
                        : 'border-theme'
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-lg shrink-0 border border-white/60 shadow-sm"
                      style={{ background: wp.swatch }}
                    />
                    <span className="text-xs">{wp.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between pt-2 border-t border-theme">
              <div>
                <div className="text-xs font-bold">Chế độ chữ to (người lớn tuổi)</div>
                <div className="text-[11px] text-muted">Phóng lớn toàn bộ chữ để dễ đọc hơn</div>
              </div>
              <input
                type="checkbox"
                checked={settings.elderMode}
                onChange={(e) => onUpdateSettings({ elderMode: e.target.checked })}
                className="w-5 h-5 accent-[var(--accent)]"
              />
            </label>

            <div className="flex items-center justify-between pt-2 border-t border-theme">
              <div>
                <div className="text-xs font-bold">Thông báo trình duyệt</div>
                <div className="text-[11px] text-muted">
                  {settings.notificationsEnabled ? 'Đã bật nhắc nhở' : 'Chưa cấp quyền thông báo'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleRequestNotifications}
                className="px-3 py-1.5 rounded-xl card-alt text-xs font-bold text-accent"
              >
                {settings.notificationsEnabled ? 'Kiểm tra' : 'Bật'}
              </button>
            </div>
          </div>

          <div className="card-surface rounded-3xl p-4 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <LayoutGrid className="w-4 h-4 text-accent" /> Widget màn hình chính
            </h3>
            <p className="text-xs text-muted">
              Xem nhanh ngày Dương – Âm, Can Chi và Hoàng đạo ngay ngoài màn hình chính điện thoại (chạy offline).
            </p>

            {/* Live Widget Preview */}
            <div className="flex justify-center py-1">
              <div className="w-40 rounded-2xl overflow-hidden border-2 border-[#E7D5B8] bg-[#FFFBF2] shadow-md text-center">
                <div className="bg-[#9B1C1C] px-2 py-1.5">
                  <div className="text-[10px] font-bold text-[#FDE68A]">
                    THÁNG {todaySummary.solar.month} / {todaySummary.solar.year}
                  </div>
                  <div className="text-[11px] font-bold text-white">{todaySummary.weekdayLabel}</div>
                </div>
                <div className="py-2 px-2">
                  <div
                    className={`text-4xl font-extrabold leading-none ${
                      todaySummary.weekday === 0 ? 'text-[#9B1C1C]' : 'text-[#1E293B]'
                    }`}
                  >
                    {todaySummary.solar.day}
                  </div>
                  <div className="mt-1.5 inline-block rounded-lg bg-[#FEF3C7] px-2.5 py-1">
                    <div className="text-[11px] font-bold text-[#9B1C1C]">
                      {todaySummary.lunar.day}/{todaySummary.lunar.month}
                      {todaySummary.lunar.leap ? ' (N)' : ''} ÂL
                    </div>
                    <div className="text-[9px] text-[#475569]">
                      {todaySummary.dayCanChi.text} • {todaySummary.monthStatus}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await requestAddHomeWidget();
                  setWidgetMsg(res.message);
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
              >
                <LayoutGrid className="w-4 h-4" /> Thêm Widget
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await refreshHomeWidgets();
                  setWidgetMsg(
                    ok
                      ? 'Đã cập nhật dữ liệu mới nhất lên Widget!'
                      : 'Trên app Android, Widget tự cập nhật mỗi 30 phút và mỗi khi mở app.'
                  );
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl card-alt text-accent text-xs font-bold border border-theme"
              >
                <RefreshCw className="w-4 h-4" /> Làm mới
              </button>
            </div>
            {widgetMsg && <p className="text-xs font-semibold text-accent">{widgetMsg}</p>}
            <p className="text-[11px] text-muted">
              Cách thủ công: Nhấn giữ khoảng trống trên màn hình chính → chọn <b>Widget</b> → kéo <b>Lịch Vạn Niên Việt</b> ra ngoài.
            </p>
          </div>

          <div className="card-surface rounded-3xl p-4 space-y-3">
            <h3 className="text-sm font-bold">Sao lưu & Phục hồi dữ liệu (JSON)</h3>
            <p className="text-xs text-muted">
              Xuất toàn bộ hồ sơ tuổi, danh sách ngày giỗ / sự kiện âm lịch để chuyển sang máy khác.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
              >
                <Download className="w-4 h-4" /> Xuất JSON
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl card-alt text-accent text-xs font-bold border border-theme"
              >
                <Upload className="w-4 h-4" /> Nhập JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
            {backupMsg && <p className="text-xs font-semibold text-accent">{backupMsg}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

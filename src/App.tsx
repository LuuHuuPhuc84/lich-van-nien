import { useEffect, useMemo, useState } from 'react';
import { BottomNav, type TabKey } from './components/BottomNav.tsx';
import { getDaySummary } from './core/dayDetails.ts';
import { getTodaySolar } from './core/lunar.ts';
import {
  loadEvents,
  loadProfiles,
  loadSettings,
  saveEvents,
  saveProfiles,
  saveSettings
} from './core/storage.ts';
import type { AppSettings, BackupPayload, LunarEvent, SolarDate, UserProfile } from './core/types.ts';
import { ConverterView } from './views/ConverterView.tsx';
import { FengShuiView } from './views/FengShuiView.tsx';
import { MonthView } from './views/MonthView.tsx';
import { TodayView } from './views/TodayView.tsx';
import { UtilitiesView } from './views/UtilitiesView.tsx';

export default function App() {
  const [tab, setTab] = useState<TabKey>('today');
  const [selectedDate, setSelectedDate] = useState<SolarDate>(() => getTodaySolar());

  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [events, setEvents] = useState<LunarEvent[]>(() => loadEvents());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.setAttribute('data-elder', String(settings.elderMode));
  }, [settings.theme, settings.elderMode]);

  const daySummary = useMemo(() => getDaySummary(selectedDate), [selectedDate]);

  const defaultProfile = useMemo(
    () => profiles.find((p) => p.id === settings.defaultProfileId) ?? profiles[0],
    [profiles, settings.defaultProfileId]
  );

  const eventsForSelectedDay = useMemo(() => {
    return events.filter((ev) => {
      if (ev.calendar === 'solar') {
        return (
          ev.day === selectedDate.day &&
          ev.month === selectedDate.month &&
          (ev.repeatYearly || ev.year === selectedDate.year)
        );
      }
      return (
        daySummary.lunar.leap === 0 &&
        ev.day === daySummary.lunar.day &&
        ev.month === daySummary.lunar.month &&
        (ev.repeatYearly || ev.year === selectedDate.year)
      );
    });
  }, [events, selectedDate, daySummary.lunar]);

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const handleAddProfile = (profile: UserProfile) => {
    setProfiles((prev) => {
      const next = [...prev, profile];
      saveProfiles(next);
      if (prev.length === 0) {
        handleUpdateSettings({ defaultProfileId: profile.id });
      }
      return next;
    });
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveProfiles(next);
      if (settings.defaultProfileId === id) {
        handleUpdateSettings({ defaultProfileId: next[0]?.id });
      }
      return next;
    });
  };

  const handleAddEvent = (ev: LunarEvent) => {
    setEvents((prev) => {
      const next = [...prev, ev];
      saveEvents(next);
      return next;
    });
  };

  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveEvents(next);
      return next;
    });
  };

  const handleRestoreAll = (payload: BackupPayload) => {
    setProfiles(payload.profiles);
    setEvents(payload.events);
    setSettings(payload.settings);
  };

  const jumpToDateAndShowToday = (date: SolarDate) => {
    setSelectedDate(date);
    setTab('today');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Compact top app bar */}
      <header className="sticky top-0 z-30 card-surface border-b px-4 py-2.5">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-sm font-extrabold tracking-tight text-accent">
              LỊCH VẠN NIÊN VIỆT
            </h1>
            <p className="text-[10px] text-muted">Offline • Không quảng cáo</p>
          </div>
          <div className="text-right text-[11px] font-semibold">
            <div>Năm {daySummary.yearCanChi.text}</div>
            <div className="text-muted">
              {daySummary.lunar.day}/{daySummary.lunar.month} ÂL
            </div>
          </div>
        </div>
      </header>

      {/* Main scrollable content */}
      <main className="flex-1 max-w-lg w-full mx-auto px-3.5 pt-3.5 pb-24">
        {tab === 'today' && (
          <TodayView
            selectedDate={selectedDate}
            day={daySummary}
            onSelectDate={setSelectedDate}
            defaultProfile={defaultProfile}
            eventsForDay={eventsForSelectedDay}
          />
        )}
        {tab === 'month' && (
          <MonthView
            selectedDate={selectedDate}
            onSelectDateAndOpenToday={jumpToDateAndShowToday}
            events={events}
          />
        )}
        {tab === 'convert' && <ConverterView onJumpToDate={jumpToDateAndShowToday} />}
        {tab === 'fengshui' && (
          <FengShuiView
            profiles={profiles}
            defaultProfileId={settings.defaultProfileId}
            onAddProfile={handleAddProfile}
            onDeleteProfile={handleDeleteProfile}
            onSetDefaultProfile={(id) => handleUpdateSettings({ defaultProfileId: id })}
          />
        )}
        {tab === 'utilities' && (
          <UtilitiesView
            events={events}
            settings={settings}
            onAddEvent={handleAddEvent}
            onDeleteEvent={handleDeleteEvent}
            onUpdateSettings={handleUpdateSettings}
            onRestoreAll={handleRestoreAll}
          />
        )}
      </main>

      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}

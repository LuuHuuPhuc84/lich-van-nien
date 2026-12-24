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
import { ExploreView } from './views/ExploreView.tsx';
import { FortuneView } from './views/FortuneView.tsx';
import { MonthView } from './views/MonthView.tsx';
import { PrayersView } from './views/PrayersView.tsx';
import { TodayView } from './views/TodayView.tsx';

export default function App() {
  const [tab, setTab] = useState<TabKey>('today');
  const [exploreInitial, setExploreInitial] = useState<'menu' | 'converter' | 'fengshui' | 'events' | 'settings'>('menu');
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

  const openExplore = (route: 'menu' | 'converter' | 'fengshui' | 'events' | 'settings') => {
    setExploreInitial(route);
    setTab('explore');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 max-w-lg w-full mx-auto px-3.5 pt-3.5 pb-24">
        {tab === 'today' && (
          <TodayView
            selectedDate={selectedDate}
            day={daySummary}
            onSelectDate={setSelectedDate}
            defaultProfile={defaultProfile}
            eventsForDay={eventsForSelectedDay}
            wallpaper={settings.wallpaper}
            onOpenMonth={() => setTab('month')}
            onOpenEvents={() => openExplore('events')}
            onOpenHolidays={() => openExplore('converter')}
          />
        )}
        {tab === 'month' && (
          <MonthView
            selectedDate={selectedDate}
            onSelectDateAndOpenToday={jumpToDateAndShowToday}
            onAddEventClick={() => openExplore('events')}
            events={events}
          />
        )}
        {tab === 'prayers' && <PrayersView />}
        {tab === 'fortune' && <FortuneView />}
        {tab === 'explore' && (
          <ExploreView
            key={exploreInitial}
            initialRoute={exploreInitial}
            profiles={profiles}
            events={events}
            settings={settings}
            onAddProfile={handleAddProfile}
            onDeleteProfile={handleDeleteProfile}
            onSetDefaultProfile={(id) => handleUpdateSettings({ defaultProfileId: id })}
            onAddEvent={handleAddEvent}
            onDeleteEvent={handleDeleteEvent}
            onUpdateSettings={handleUpdateSettings}
            onRestoreAll={handleRestoreAll}
            onJumpToDate={jumpToDateAndShowToday}
          />
        )}
      </main>

      <BottomNav
        active={tab}
        onChange={(next) => {
          if (next === 'explore') setExploreInitial('menu');
          setTab(next);
        }}
      />
    </div>
  );
}

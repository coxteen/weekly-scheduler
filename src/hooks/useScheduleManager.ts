import { useState, useEffect, useRef } from 'react';
import type { WeeklyScheduleConfig, ScheduleEvent, ScheduleTheme } from '../types/schedule';
import {
  generateWeekDaysFromStartDate,
  getDefaultWeekStartDate,
  getEffectiveScheduleRange,
} from '../utils/dateUtils';
import { parseExcelToSchedule } from '../utils/excelScheduleParser';
import rawData from '../data/mockSchedule.json';
import { PRESET_THEMES } from '../data/themes';

const STORAGE_KEY = 'zborhub_weekly_schedule_config';

export interface ImportStatus {
  state: 'idle' | 'loading' | 'success' | 'error';
  message: string;
}

export function useScheduleManager() {
  const getInitialSchedule = (): WeeklyScheduleConfig => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WeeklyScheduleConfig;
        const range = getEffectiveScheduleRange(parsed.days, parsed.startDate);
        return {
          ...parsed,
          startDate: range.startDate,
          endDate: range.endDate,
        };
      }
    } catch (e) {
      console.error('Nu s-au putut încărca datele din localStorage:', e);
    }

    const defaultData = rawData as WeeklyScheduleConfig;
    const forestTheme = PRESET_THEMES.find((t) => t.id === 'forest') || defaultData.theme;
    const defaultStartDate = getDefaultWeekStartDate();
    const initialDays = generateWeekDaysFromStartDate(defaultStartDate, defaultData.days);
    const range = getEffectiveScheduleRange(initialDays, defaultStartDate);

    return {
      ...defaultData,
      startDate: range.startDate,
      endDate: range.endDate,
      includeYear: false,
      days: initialDays,
      theme: forestTheme,
    };
  };

  const [schedule, setSchedule] = useState<WeeklyScheduleConfig>(getInitialSchedule);

  const [importStatus, setImportStatus] = useState<ImportStatus>({
    state: 'idle',
    message: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
    } catch (e) {
      console.error('Eroare la salvarea în localStorage:', e);
    }
  }, [schedule]);

  const scheduleRef = useRef(schedule);
  scheduleRef.current = schedule;

  const importFromExcel = async (file: File): Promise<void> => {
    setImportStatus({ state: 'loading', message: `Se procesează "${file.name}"...` });

    try {
      const buffer = await file.arrayBuffer();
      const currentSchedule = scheduleRef.current;
      const parsed = await parseExcelToSchedule(buffer, currentSchedule);

      const sanitizedDays = parsed.days.map((day) => ({
        ...day,
        events: day.events.map((ev, idx) => ({
          ...ev,
          id: ev.id && typeof ev.id === 'string' && ev.id.trim() !== ''
            ? ev.id.trim()
            : `ev-${day.id}-${idx}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        })),
      }));

      const totalEvents = sanitizedDays.reduce((sum, d) => sum + d.events.length, 0);

      if (totalEvents === 0) {
        setImportStatus({
          state: 'error',
          message: 'Fișierul a fost citit, dar nu conține ateliere detectabile.',
        });
        return;
      }

      const range = getEffectiveScheduleRange(sanitizedDays, currentSchedule.startDate);

      const sanitizedSchedule: WeeklyScheduleConfig = {
        ...currentSchedule,
        ...parsed,
        days: sanitizedDays,
        theme: currentSchedule.theme,
        startDate: range.startDate,
        endDate: range.endDate,
        includeYear: currentSchedule.includeYear,
      };

      setSchedule(sanitizedSchedule);
      setImportStatus({
        state: 'success',
        message: `S-au importat și salvat cu succes ${totalEvents} evenimente!`,
      });

      setTimeout(() => {
        setImportStatus((prev) => (prev.state === 'success' ? { state: 'idle', message: '' } : prev));
      }, 3500);
    } catch (error) {
      console.error('[Excel Import Error]:', error);
      setImportStatus({
        state: 'error',
        message: error instanceof Error ? error.message : 'Eroare la parsarea fișierului.',
      });
    }
  };

  const resetToDefaultSchedule = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error('Eroare la curățarea localStorage:', e);
    }

    const defaultData = rawData as WeeklyScheduleConfig;
    const forestTheme = PRESET_THEMES.find((t) => t.id === 'forest') || defaultData.theme;
    const defaultStartDate = getDefaultWeekStartDate();
    const initialDays = generateWeekDaysFromStartDate(defaultStartDate, defaultData.days);
    const range = getEffectiveScheduleRange(initialDays, defaultStartDate);

    const freshSchedule: WeeklyScheduleConfig = {
      ...defaultData,
      startDate: range.startDate,
      endDate: range.endDate,
      includeYear: false,
      days: initialDays,
      theme: forestTheme,
    };

    setSchedule(freshSchedule);
    setImportStatus({
      state: 'success',
      message: 'Programul a fost resetat la datele de bază!',
    });

    setTimeout(() => {
      setImportStatus((prev) => (prev.state === 'success' ? { state: 'idle', message: '' } : prev));
    }, 3000);
  };

  const handleStartDateChange = (newStartDate: string) => {
    setSchedule((prev) => {
      const updatedDays = generateWeekDaysFromStartDate(newStartDate, prev.days);
      const range = getEffectiveScheduleRange(updatedDays, newStartDate);

      return {
        ...prev,
        startDate: range.startDate,
        endDate: range.endDate,
        days: updatedDays,
      };
    });
  };

  const toggleDayEnabled = (dayId: string) => {
    setSchedule((prev) => {
      const updatedDays = prev.days.map((day) =>
        day.id === dayId ? { ...day, isEnabled: !day.isEnabled } : day
      );

      const range = getEffectiveScheduleRange(updatedDays, prev.startDate);

      return {
        ...prev,
        startDate: range.startDate,
        endDate: range.endDate,
        days: updatedDays,
      };
    });
  };

  const handleIncludeYearToggle = (include: boolean) => {
    setSchedule((prev) => ({
      ...prev,
      includeYear: include,
    }));
  };

  const handleThemeChange = (theme: ScheduleTheme) => {
    setSchedule((prev) => ({
      ...prev,
      theme,
    }));
  };

  const updateEvent = (dayId: string, eventId: string, updatedFields: Partial<ScheduleEvent>) => {
    setSchedule((prev) => ({
      ...prev,
      days: prev.days.map((day) => {
        if (day.id !== dayId) return day;
        return {
          ...day,
          events: day.events.map((ev) =>
            ev.id === eventId ? { ...ev, ...updatedFields } : ev
          ),
        };
      }),
    }));
  };

  const addEvent = (dayId: string) => {
    const newEvent: ScheduleEvent = {
      id: `e-${Date.now()}`,
      title: 'Atelier Nou',
      feature: 'detalii atelier',
      time: '18:00 - 19:30',
      emoji: '✨',
    };

    setSchedule((prev) => ({
      ...prev,
      days: prev.days.map((day) =>
        day.id === dayId ? { ...day, events: [...day.events, newEvent] } : day
      ),
    }));
  };

  const deleteEvent = (dayId: string, eventId: string) => {
    setSchedule((prev) => ({
      ...prev,
      days: prev.days.map((day) =>
        day.id === dayId
          ? { ...day, events: day.events.filter((ev) => ev.id !== eventId) }
          : day
      ),
    }));
  };

  const addEventFromTemplate = (
    dayId: string,
    template: { title: string; feature: string; emoji: string; defaultTime?: string },
    customTime?: string
  ) => {
    const newEvent: ScheduleEvent = {
      id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: template.title,
      feature: template.feature,
      time: customTime || template.defaultTime || '18:00 - 20:00',
      emoji: template.emoji,
      isHighlighted: false,
    };

    setSchedule((prev) => ({
      ...prev,
      days: prev.days.map((day) =>
        day.id === dayId ? { ...day, events: [...day.events, newEvent] } : day
      ),
    }));
  };

  const moveEvent = (dayId: string, eventId: string, direction: 'up' | 'down') => {
    setSchedule((prev) => ({
      ...prev,
      days: prev.days.map((day) => {
        if (day.id !== dayId) return day;

        const eventIndex = day.events.findIndex((ev) => ev.id === eventId);
        if (eventIndex === -1) return day;

        const newEvents = [...day.events];
        if (direction === 'up' && eventIndex > 0) {
          [newEvents[eventIndex - 1], newEvents[eventIndex]] = [newEvents[eventIndex], newEvents[eventIndex - 1]];
        } else if (direction === 'down' && eventIndex < newEvents.length - 1) {
          [newEvents[eventIndex], newEvents[eventIndex + 1]] = [newEvents[eventIndex + 1], newEvents[eventIndex]];
        }

        return { ...day, events: newEvents };
      }),
    }));
  };

  return {
    schedule,
    importStatus,
    importFromExcel,
    resetToDefaultSchedule,
    handleStartDateChange,
    handleIncludeYearToggle,
    handleThemeChange,
    toggleDayEnabled,
    updateEvent,
    addEvent,
    addEventFromTemplate,
    deleteEvent,
    moveEvent,
  };
}
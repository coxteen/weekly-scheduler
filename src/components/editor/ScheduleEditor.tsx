import { useState } from 'react';
import type { ReactNode } from 'react';
import { AppleEmojiPickerModal } from './AppleEmojiPickerModal';
import { ScheduleSettings } from './ScheduleSettings';
import { DayEditor } from './DayEditor';
import type { WeeklyScheduleConfig, ScheduleTheme, ScheduleEvent } from '../../types/schedule';
import type { ImportStatus } from '../../hooks/useScheduleManager';
import {
  loadStoredEventTemplates,
  saveStoredEventTemplates,
  type EventTemplate,
} from '../../utils/eventTemplatesService';

interface ScheduleEditorProps {
  schedule: WeeklyScheduleConfig;
  onStartDateChange: (date: string) => void;
  onIncludeYearChange?: (include: boolean) => void;
  onThemeChange: (theme: ScheduleTheme) => void;
  onToggleDayEnabled: (dayId: string) => void;
  onUpdateEvent: (dayId: string, eventId: string, fields: Partial<ScheduleEvent>) => void;
  onAddEvent: (dayId: string) => void;
  onAddEventFromTemplate?: (dayId: string, template: EventTemplate, customTime?: string) => void;
  onDeleteEvent: (dayId: string, eventId: string) => void;
  onMoveEvent: (dayId: string, eventId: string, direction: 'up' | 'down') => void;
  onImportExcel?: (file: File) => void;
  onResetSchedule?: () => void;
  importStatus?: ImportStatus;
  paginationControls?: ReactNode;
  exportControls?: ReactNode;
}

export const ScheduleEditor = ({
  schedule,
  onStartDateChange,
  onIncludeYearChange,
  onThemeChange,
  onToggleDayEnabled,
  onUpdateEvent,
  onAddEvent,
  onAddEventFromTemplate,
  onDeleteEvent,
  onMoveEvent,
  onImportExcel,
  onResetSchedule,
  importStatus,
  paginationControls,
  exportControls,
}: ScheduleEditorProps) => {
  const [expandedDay, setExpandedDay] = useState<string | null>('mon');
  const [pickerTarget, setPickerTarget] = useState<{
    dayId: string;
    eventId: string;
    currentEmoji: string;
  } | null>(null);

  // Stare globală partajată pentru toate zilele săptămânii
  const [templates, setTemplates] = useState<EventTemplate[]>(() => loadStoredEventTemplates());

  const handleSaveTemplate = (event: ScheduleEvent) => {
    if (!event.title.trim()) return;
    const newTmpl: EventTemplate = {
      id: `tmpl-${Date.now()}`,
      title: event.title,
      feature: event.feature || '',
      emoji: event.emoji || '✨',
      defaultTime: event.time || '18:00 - 20:00',
    };
    const next = [...templates, newTmpl];
    setTemplates(next);
    saveStoredEventTemplates(next);
  };

  const handleDeleteTemplate = (templateId: string) => {
    const next = templates.filter((t) => t.id !== templateId);
    setTemplates(next);
    saveStoredEventTemplates(next);
  };

  return (
    <div className="w-full flex flex-col gap-7">
      <ScheduleSettings
        schedule={schedule}
        onStartDateChange={onStartDateChange}
        onIncludeYearChange={onIncludeYearChange}
        onThemeChange={onThemeChange}
        onImportExcel={onImportExcel}
        onResetSchedule={onResetSchedule}
        importStatus={importStatus}
        paginationControls={paginationControls}
        exportControls={exportControls}
      />

      <div className="flex flex-col gap-4">
        {schedule.days.map((day) => (
          <DayEditor
            key={day.id}
            day={day}
            templates={templates}
            isExpanded={expandedDay === day.id}
            onToggleExpand={() => setExpandedDay(expandedDay === day.id ? null : day.id)}
            onToggleDayEnabled={onToggleDayEnabled}
            onAddEvent={onAddEvent}
            onAddEventFromTemplate={onAddEventFromTemplate}
            onSaveTemplate={handleSaveTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onUpdateEvent={onUpdateEvent}
            onDeleteEvent={onDeleteEvent}
            onMoveEvent={onMoveEvent}
            onOpenEmojiPicker={(dayId, eventId, currentEmoji) =>
              setPickerTarget({ dayId, eventId, currentEmoji })
            }
          />
        ))}
      </div>

      {pickerTarget && (
        <AppleEmojiPickerModal
          isOpen={Boolean(pickerTarget)}
          currentEmoji={pickerTarget.currentEmoji}
          onClose={() => setPickerTarget(null)}
          onSelectEmoji={(selectedEmoji) => {
            onUpdateEvent(pickerTarget.dayId, pickerTarget.eventId, { emoji: selectedEmoji });
          }}
        />
      )}
    </div>
  );
};
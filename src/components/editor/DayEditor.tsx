import { useState } from 'react';
import { AppleEmoji } from '../common/AppleEmoji';
import { UI_THEME } from '../../constants/uiThemeConfig';
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Sparkles,
  Eye,
  EyeOff,
  Zap,
  BookmarkPlus,
  X,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import type { DaySchedule, ScheduleEvent } from '../../types/schedule';
import type { EventTemplate } from '../../utils/eventTemplatesService';

interface DayEditorProps {
  day: DaySchedule;
  isExpanded: boolean;
  templates: EventTemplate[];
  onToggleExpand: () => void;
  onToggleDayEnabled: (dayId: string) => void;
  onAddEvent: (dayId: string) => void;
  onAddEventFromTemplate?: (dayId: string, template: EventTemplate, customTime?: string) => void;
  onSaveTemplate: (event: ScheduleEvent) => void;
  onDeleteTemplate: (templateId: string, templateTitle: string) => void;
  onUpdateEvent: (dayId: string, eventId: string, fields: Partial<ScheduleEvent>) => void;
  onMoveEvent: (dayId: string, eventId: string, direction: 'up' | 'down') => void;
  onDeleteEvent: (dayId: string, eventId: string) => void;
  onOpenEmojiPicker: (dayId: string, eventId: string, currentEmoji: string) => void;
}

export const DayEditor = ({
  day,
  isExpanded,
  templates,
  onToggleExpand,
  onToggleDayEnabled,
  onAddEvent,
  onAddEventFromTemplate,
  onSaveTemplate,
  onDeleteTemplate,
  onUpdateEvent,
  onDeleteEvent,
  onMoveEvent,
  onOpenEmojiPicker,
}: DayEditorProps) => {
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [quickTime, setQuickTime] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<EventTemplate | null>(null);

  const handleApplyTemplate = (tmpl: EventTemplate) => {
    if (onAddEventFromTemplate) {
      onAddEventFromTemplate(day.id, tmpl, quickTime.trim() || tmpl.defaultTime);
    } else {
      onAddEvent(day.id);
    }
    setShowQuickMenu(false);
    setSelectedTemplate(null);
    setQuickTime('');
  };

  const handleRemoveTemplate = (e: React.MouseEvent, templateId: string) => {
    e.stopPropagation();
    onDeleteTemplate(templateId, '');
    if (selectedTemplate?.id === templateId) {
      setSelectedTemplate(null);
      setQuickTime('');
    }
  };

  return (
    <div
      className={`border ${UI_THEME.radii.card} transition-all overflow-hidden border-[#1E293B] ${
        day.isEnabled ? 'bg-[#0F172A]' : 'bg-[#0B1120]/70 opacity-60 border-dashed'
      }`}
    >
      {/* Antet Zi */}
      <div className="flex items-center justify-between p-4 select-none hover:bg-[#162032] transition-colors">
        <div
          onClick={onToggleExpand}
          className="flex items-center gap-2.5 flex-1 cursor-pointer min-w-0"
        >
          <span
            className={`font-bold text-sm ${
              day.isEnabled ? UI_THEME.text.primary : 'text-slate-500 line-through'
            }`}
          >
            {day.dayName}
          </span>
          <span className={`text-xs ${UI_THEME.text.muted}`}>
            - {day.dayNumber} {day.monthName} ({day.events.length}{' '}
            {day.events.length === 1 ? 'atelier' : 'ateliere'})
          </span>
          {!day.isEnabled && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20">
              Exclusă din Poster
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleDayEnabled(day.id);
            }}
            title={day.isEnabled ? 'Exclude ziua din program' : 'Include ziua în program'}
            className={`p-2 rounded-lg transition-colors cursor-pointer border ${
              day.isEnabled
                ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20'
                : 'text-slate-500 bg-[#0B1120] border-[#1E293B] hover:text-slate-100 hover:border-slate-500'
            }`}
          >
            {day.isEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleExpand}
            className="p-2 text-slate-400 hover:text-slate-100 cursor-pointer"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Corp Zi */}
      {isExpanded && (
        <div className="p-4 border-t border-[#1E293B] flex flex-col gap-3.5">
          {day.events.length === 0 ? (
            <p className={`text-xs ${UI_THEME.text.muted} italic py-1`}>
              Niciun atelier configurat pentru această zi.
            </p>
          ) : (
            day.events.map((event, index) => (
              <div
                key={event.id}
                className={`p-3.5 rounded-xl border flex flex-col gap-3 transition-colors ${
                  event.isHighlighted
                    ? 'bg-[#0C2233] border-[#38BDF8]/50 shadow-md ring-1 ring-[#38BDF8]/20'
                    : 'bg-[#111827] border-[#1E293B]'
                }`}
              >
                {/* Rândul 1 */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenEmojiPicker(day.id, event.id, event.emoji)}
                    className="h-10 w-10 flex items-center justify-center border border-[#334155] rounded-xl bg-[#0B1120] hover:bg-[#162032] transition-colors shadow-xs shrink-0 cursor-pointer"
                    title="Alege emoji Apple"
                  >
                    <AppleEmoji emoji={event.emoji} size={24} />
                  </button>

                  <input
                    type="text"
                    value={event.title}
                    placeholder="Titlu atelier"
                    onChange={(e) =>
                      onUpdateEvent(day.id, event.id, { title: e.target.value })
                    }
                    className={`flex-1 text-xs md:text-sm font-bold border border-[#1E293B] ${UI_THEME.radii.control} px-3 py-2 ${UI_THEME.backgrounds.input} ${UI_THEME.text.primary} outline-none ${UI_THEME.backgrounds.inputFocus}`}
                  />

                  {/* Butoane PC */}
                  <div className="hidden md:flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => onMoveEvent(day.id, event.id, 'up')}
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-[#162032] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      title="Mută mai sus"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === day.events.length - 1}
                      onClick={() => onMoveEvent(day.id, event.id, 'down')}
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-[#162032] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      title="Mută mai jos"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSaveTemplate(event)}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#38BDF8] hover:bg-[#162032] transition-colors cursor-pointer"
                      title="Salvează ca șablon favorit"
                    >
                      <BookmarkPlus className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateEvent(day.id, event.id, {
                          isHighlighted: !event.isHighlighted,
                        })
                      }
                      className={`p-2 rounded-lg transition-colors cursor-pointer ${
                        event.isHighlighted
                          ? 'text-amber-300 bg-amber-400/15 border border-amber-400/30 shadow-xs'
                          : 'text-slate-400 hover:text-amber-300 hover:bg-[#162032]'
                      }`}
                      title={
                        event.isHighlighted
                          ? 'Elimină evidențierea specială'
                          : 'Marchează ca eveniment special'
                      }
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteEvent(day.id, event.id)}
                      className="text-slate-400 hover:text-red-400 p-2 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                      title="Șterge atelier"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Rândul 2 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="flex items-center gap-2 w-full">
                    <input
                      type="text"
                      value={event.feature || ''}
                      placeholder="Subtitlu / Gazdă"
                      onChange={(e) =>
                        onUpdateEvent(day.id, event.id, { feature: e.target.value })
                      }
                      className={`w-full text-xs italic border border-[#1E293B] ${UI_THEME.radii.control} px-3 py-2 ${UI_THEME.backgrounds.input} ${UI_THEME.text.primary} outline-none ${UI_THEME.backgrounds.inputFocus}`}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-1.5 w-full min-w-0">
                    <input
                      type="text"
                      value={event.time || ''}
                      placeholder="Interval orar"
                      onChange={(e) =>
                        onUpdateEvent(day.id, event.id, { time: e.target.value })
                      }
                      className={`w-28 sm:w-36 md:w-auto md:flex-1 min-w-0 text-[11px] sm:text-xs border border-[#1E293B] ${UI_THEME.radii.control} px-2 sm:px-3 py-2 ${UI_THEME.backgrounds.input} ${UI_THEME.text.primary} outline-none ${UI_THEME.backgrounds.inputFocus}`}
                    />

                    {/* Butoane mobile */}
                    <div className="md:hidden flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => onMoveEvent(day.id, event.id, 'up')}
                        className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 bg-[#0B1120] border border-[#1E293B] disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === day.events.length - 1}
                        onClick={() => onMoveEvent(day.id, event.id, 'down')}
                        className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 bg-[#0B1120] border border-[#1E293B] disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onSaveTemplate(event)}
                        title="Salvează ca favorit"
                        className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-[#38BDF8] bg-[#0B1120] border border-[#1E293B] active:scale-95 transition-all cursor-pointer"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onUpdateEvent(day.id, event.id, {
                            isHighlighted: !event.isHighlighted,
                          })
                        }
                        title={event.isHighlighted ? 'Elimină evidențierea' : 'Evidențiază atelier'}
                        className={`h-8 w-8 flex items-center justify-center rounded-lg border active:scale-95 transition-all cursor-pointer ${
                          event.isHighlighted
                            ? 'text-amber-300 bg-amber-400/20 border-amber-400/40 shadow-xs'
                            : 'text-slate-400 bg-[#0B1120] border-[#1E293B] hover:text-amber-300'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteEvent(day.id, event.id)}
                        title="Șterge atelier"
                        className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-400 bg-[#0B1120] border border-[#1E293B] hover:bg-red-500/10 hover:border-red-500/30 active:scale-95 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Adăugare & Quick Add */}
          <div className="flex flex-col gap-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAddEvent(day.id)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-dashed border-[#334155] rounded-xl text-xs font-semibold text-slate-300 hover:bg-[#162032] hover:border-[#38BDF8]/60 hover:text-slate-100 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Adaugă Atelier Nou
              </button>

              <button
                type="button"
                onClick={() => setShowQuickMenu(!showQuickMenu)}
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  showQuickMenu
                    ? 'btn-subtle-cyan'
                    : 'btn-subtle-dark text-[#38BDF8]'
                }`}
                title="Adaugă din evenimentele favorite"
              >
                <Zap className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Quick Add</span>
              </button>
            </div>

            {/* Meniu Quick Add */}
            {showQuickMenu && (
              <div className="p-3 bg-[#0B1120] border border-[#38BDF8]/30 rounded-xl flex flex-col gap-2.5 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#38BDF8] uppercase tracking-wider">
                    Alege Șablon Favorit
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Apasă pe X pentru a șterge din listă
                  </span>
                </div>

                {templates.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-1">
                    Nu ai niciun șablon salvat. Poți adăuga apăsând pe pictograma de marcaj (Bookmark) din dreptul oricărui atelier.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                    {templates.map((tmpl) => {
                      const isSelected = selectedTemplate?.id === tmpl.id;
                      return (
                        <div
                          key={tmpl.id}
                          onClick={() => {
                            setSelectedTemplate(tmpl);
                            setQuickTime(tmpl.defaultTime || '');
                          }}
                          className={`group flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer select-none ${
                            isSelected
                              ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-slate-100 shadow-xs'
                              : 'bg-[#111827] border-[#1E293B] text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          <span>{tmpl.emoji}</span>
                          <span>{tmpl.title}</span>

                          <button
                            type="button"
                            onClick={(e) => handleRemoveTemplate(e, tmpl.id)}
                            title={`Șterge "${tmpl.title}" din favorite`}
                            className="ml-1 p-0.5 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {selectedTemplate && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2.5 border-t border-[#1E293B]">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-sm">{selectedTemplate.emoji}</span>
                      <span className="text-xs font-bold text-slate-200 truncate max-w-[150px] sm:max-w-[130px]">
                        {selectedTemplate.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-1 w-full min-w-0">
                      <input
                        type="text"
                        placeholder="Interval orar (ex: 18:00 - 20:00)"
                        value={quickTime}
                        onChange={(e) => setQuickTime(e.target.value)}
                        className="flex-1 min-w-0 px-2.5 py-1.5 text-[11px] sm:text-xs bg-[#111827] border border-[#1E293B] rounded-lg text-slate-100 outline-none focus:border-[#38BDF8]"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyTemplate(selectedTemplate)}
                        className="btn-subtle-cyan shrink-0 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                      >
                        Adaugă
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export interface EventTemplate {
  id: string;
  title: string;
  feature: string;
  emoji: string;
  defaultTime?: string;
}

const TEMPLATES_STORAGE_KEY = 'zborhub_favorite_event_templates';

export const DEFAULT_TEMPLATES: EventTemplate[] = [
  {
    id: 'tmpl-boardgames',
    title: 'Board Games Night',
    feature: 'Zbor Hub',
    emoji: '🎲',
    defaultTime: '18:00 - 21:00',
  },
  {
    id: 'tmpl-movie',
    title: 'Seară de Film',
    feature: 'Proiecție & Discuții',
    emoji: '🎬',
    defaultTime: '19:00 - 21:30',
  },
  {
    id: 'tmpl-english',
    title: 'English Speaking Club',
    feature: 'Conversație liberă',
    emoji: '💬',
    defaultTime: '18:30 - 20:00',
  },
  {
    id: 'tmpl-workshop',
    title: 'Atelier de Creație',
    feature: 'Materiale incluse',
    emoji: '🎨',
    defaultTime: '17:30 - 19:30',
  },
];

export function loadStoredEventTemplates(): EventTemplate[] {
  try {
    const raw = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    if (!raw) return DEFAULT_TEMPLATES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_TEMPLATES;
  } catch {
    return DEFAULT_TEMPLATES;
  }
}

export function saveStoredEventTemplates(templates: EventTemplate[]): void {
  try {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
  } catch (e) {
    console.error('Eroare salvare favorite:', e);
  }
}

export function deleteStoredEventTemplate(templateId: string): EventTemplate[] {
  const currentTemplates = loadStoredEventTemplates();
  const updatedTemplates = currentTemplates.filter((t) => t.id !== templateId);
  saveStoredEventTemplates(updatedTemplates);
  return updatedTemplates;
}
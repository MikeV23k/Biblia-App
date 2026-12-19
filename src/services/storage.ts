import type { AppState, ReminderSettings } from '../types/bible';
import { BOOKS } from '../data/books';
import { DEFAULT_COMPARE_ID, DEFAULT_TRANSLATION_ID } from '../data/translations';

const STORAGE_KEY = 'biblia_studio_v2';
const LEGACY_KEY = 'bib1';

export const MEMORY_INTERVALS = [1, 3, 7, 14, 30, 60];

export function todayYmd(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function daysBetween(startIsoOrYmd: string, endYmd = todayYmd()): number {
  const s = new Date(startIsoOrYmd.slice(0, 10) + 'T00:00:00');
  const e = new Date(endYmd + 'T00:00:00');
  return Math.round((e.getTime() - s.getTime()) / 86400000);
}

export function defaultReminders(): ReminderSettings {
  return {
    enabled: false,
    frequency: 'spontaneous',
    windowStart: '09:00',
    windowEnd: '20:00',
    contentKind: 'mixed',
    browserNotify: false,
    lastShownDate: '',
    lastDismissedDate: '',
    lastNotifiedDate: '',
  };
}

export function isDefaultFolderName(name: string): boolean {
  return name === 'Favoritos' || name === 'Favorites';
}

export function normalizeFolderLabel(name: string, defaultLabel: string): string {
  return isDefaultFolderName(name) ? defaultLabel : name;
}

export function defaultState(): AppState {
  return {
    ver: DEFAULT_TRANSLATION_ID,
    compareVer: DEFAULT_COMPARE_ID,
    compareOpen: false,
    bookId: 'JHN',
    chapter: 1,
    theme: 'auto',
    font: 'Literata',
    fontSize: 19,
    showDropCap: true,
    showHeadings: true,
    highlights: {},
    notes: {},
    favorites: {},
    readChapters: {},
    inductive: {},
    plans: {},
    memory: {},
    streak: { count: 0, lastDate: '' },
    glossaryHints: true,
    reminders: defaultReminders(),
    prayers: [],
  };
}

// Estado de la versión anterior (Biblia de un solo archivo, clave "bib1").
// Usaba índices desde 0 ("libro.capítulo.versículo"); la versión nueva usa
// códigos de libro y números desde 1 ("JHN:3:16").
interface LegacyState {
  theme?: string;
  fs?: number;
  hl?: Record<string, number>;
  nt?: Record<string, string>;
  fv?: Record<string, string | number>;
  rl?: Record<string, unknown>;
  rt?: Record<string, string>;
  oi?: Record<string, { o?: string; i?: string; a?: string }>;
  pl?: Record<string, string>;
}

function legacyRef(key: string, withVerse: boolean): string | null {
  const parts = key.split('.').map(Number);
  const book = BOOKS[parts[0]];
  if (!book || parts.some((n) => !Number.isInteger(n) || n < 0)) return null;
  return withVerse
    ? `${book.id}:${parts[1] + 1}:${parts[2] + 1}`
    : `${book.id}:${parts[1] + 1}`;
}

function migrateLegacy(base: AppState, l: LegacyState): void {
  if (l.theme === 'light' || l.theme === 'sepia' || l.theme === 'dark' || l.theme === 'navy') {
    base.theme = l.theme;
  }
  if (typeof l.fs === 'number') {
    base.fontSize = Math.min(30, Math.max(15, l.fs));
  }
  for (const [k, v] of Object.entries(l.hl || {})) {
    const ref = legacyRef(k, true);
    if (ref && typeof v === 'number') base.highlights[ref] = v;
  }
  for (const [k, v] of Object.entries(l.nt || {})) {
    const ref = legacyRef(k, true);
    if (ref && v) base.notes[ref] = v;
  }
  for (const [k, v] of Object.entries(l.fv || {})) {
    const ref = legacyRef(k, true);
    if (ref && v) base.favorites[ref] = v === 1 ? 'Favoritos' : String(v);
  }
  for (const k of Object.keys(l.rl || {})) {
    const ref = legacyRef(k, false);
    if (ref) base.readChapters[ref] = l.rt?.[k] || todayYmd();
  }
  for (const [k, v] of Object.entries(l.oi || {})) {
    const ref = legacyRef(k, false);
    if (ref && v) base.inductive[ref] = v;
  }
  for (const [id, iso] of Object.entries(l.pl || {})) {
    if (iso) base.plans[id] = { startDate: String(iso).slice(0, 10), extraDays: 0 };
  }
}

export function loadState(): AppState {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return {
        ...base,
        ...parsed,
        highlights: parsed.highlights || {},
        notes: parsed.notes || {},
        favorites: parsed.favorites || {},
        readChapters: parsed.readChapters || {},
        inductive: parsed.inductive || {},
        plans: parsed.plans || {},
        memory: parsed.memory || {},
        streak: parsed.streak || { count: 0, lastDate: '' },
        reminders: { ...defaultReminders(), ...(parsed.reminders || {}) },
        prayers: Array.isArray(parsed.prayers) ? parsed.prayers : [],
      };
    }

    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      migrateLegacy(base, JSON.parse(legacy) as LegacyState);
    }
  } catch {
    // Fallback cleanly
  }
  return base;
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function bumpStreak(prev: { count: number; lastDate: string }): {
  count: number;
  lastDate: string;
} {
  const today = todayYmd();
  if (prev.lastDate === today) return prev;
  const yesterday = todayYmd(-1);
  if (prev.lastDate === yesterday) {
    return { count: prev.count + 1, lastDate: today };
  }
  return { count: 1, lastDate: today };
}

export function getActiveStreak(streak: { count: number; lastDate: string }): number {
  if (!streak.count || !streak.lastDate) return 0;
  const today = todayYmd();
  const yesterday = todayYmd(-1);
  return streak.lastDate === today || streak.lastDate === yesterday ? streak.count : 0;
}

export function exportBackupJson(state: AppState): void {
  const payload = {
    app: 'biblia-lectura-y-estudio',
    version: 2,
    exportedAt: new Date().toISOString(),
    state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `biblia-respaldo-${todayYmd()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseBackupJson(rawText: string): AppState | null {
  try {
    const parsed = JSON.parse(rawText) as { state?: Partial<AppState> } & Partial<AppState>;
    const candidate = parsed.state || parsed;
    if (!candidate || typeof candidate !== 'object') return null;
    if (!('readChapters' in candidate) && !('notes' in candidate) && !('highlights' in candidate)) {
      return null;
    }
    const base = defaultState();
    return {
      ...base,
      ...candidate,
      highlights: candidate.highlights || {},
      notes: candidate.notes || {},
      favorites: candidate.favorites || {},
      readChapters: candidate.readChapters || {},
      inductive: candidate.inductive || {},
      plans: candidate.plans || {},
      memory: candidate.memory || {},
      streak: candidate.streak || { count: 0, lastDate: '' },
      reminders: { ...defaultReminders(), ...(candidate.reminders || {}) },
      prayers: Array.isArray(candidate.prayers) ? candidate.prayers : [],
    };
  } catch {
    return null;
  }
}

export function needsBackupReminder(state: AppState): boolean {
  const totalSaved =
    Object.keys(state.notes).length +
    Object.keys(state.highlights).length +
    Object.keys(state.favorites).length +
    Object.keys(state.inductive).length;
  if (totalSaved < 3) return false;
  const today = todayYmd();
  if (state.hideBackupReminderUntil && state.hideBackupReminderUntil > today) {
    return false;
  }
  if (!state.lastBackupDate) return true;
  return daysBetween(state.lastBackupDate, today) >= 30;
}

const MIGRATION_PREFIX = '#migrate=';
const MIGRATION_KEYS = [STORAGE_KEY, LEGACY_KEY];

/**
 * Recibe los datos que la dirección vieja (mikev23k.github.io/Biblia) envía al redirigir a este dominio.
 * Solo guarda las claves conocidas y nunca sobrescribe datos que ya existan aquí.
 * Debe ejecutarse antes de cargar el estado de la app.
 */
export function adoptMigratedData(): void {
  try {
    const hash = window.location.hash;
    if (!hash.startsWith(MIGRATION_PREFIX)) return;
    const b64 = hash.slice(MIGRATION_PREFIX.length).replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(escape(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))));
    const bag = JSON.parse(json) as Record<string, unknown>;
    for (const key of MIGRATION_KEYS) {
      const value = bag[key];
      if (typeof value !== 'string' || localStorage.getItem(key) !== null) continue;
      JSON.parse(value); // descarta contenido que no sea JSON válido
      localStorage.setItem(key, value);
    }
  } catch {
    // Datos dañados o incompletos: se ignoran y la app arranca con normalidad.
  } finally {
    // Quita los datos de la barra de direcciones y del historial.
    if (window.location.hash.startsWith(MIGRATION_PREFIX)) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }
}

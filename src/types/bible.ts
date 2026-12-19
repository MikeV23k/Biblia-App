export type ThemeMode = 'auto' | 'light' | 'sepia' | 'dark' | 'navy';

export type ReadingFont =
  | 'Literata'
  | 'Lora'
  | 'EB Garamond'
  | 'Source Serif 4'
  | 'Atkinson Hyperlegible';

export type NavTab = 'leer' | 'hoy' | 'buscar' | 'aprender' | 'guardados';

export interface TranslationMeta {
  id: string;
  shortName: string;
  name: string;
  language: 'es' | 'en';
  era: string;
  style: string;
  licenseLabel: string;
  licenseUrl: string;
  attribution: string;
  recommendedForNewReaders?: boolean;
  publicDomain?: boolean;
}

export interface BookMeta {
  index: number;
  id: string;
  nameEs: string;
  nameEn: string;
  chapters: number;
  testament: 'OT' | 'NT';
  genre: string;
  author: string;
  date: string;
  audience: string;
  whyItMatters: string;
  period: string;
}

export interface ChapterBlockHeading {
  type: 'heading';
  text: string;
}

export interface ChapterBlockVerse {
  type: 'verse';
  number: number;
  text: string;
  poemLines?: string[];
  footnotes?: string[];
}

export type ChapterBlock = ChapterBlockHeading | ChapterBlockVerse;

export interface ParsedChapter {
  translationId: string;
  bookId: string;
  chapter: number;
  blocks: ChapterBlock[];
  verses: Record<number, string>;
  maxVerse: number;
}

export interface InductiveNote {
  o?: string;
  i?: string;
  a?: string;
}

export interface MemoryItem {
  ref: string;
  bookId: string;
  chapter: number;
  vStart: number;
  vEnd: number;
  stage: number;
  due: string;
  translationId: string;
}

export type ReminderFrequency = 'off' | 'daily' | 'spontaneous';
export type ReminderContentKind = 'verse' | 'plan' | 'mixed';

export interface ReminderSettings {
  enabled: boolean;
  frequency: ReminderFrequency;
  windowStart: string;
  windowEnd: string;
  contentKind: ReminderContentKind;
  browserNotify: boolean;
  lastShownDate: string;
  lastDismissedDate: string;
  lastNotifiedDate: string;
}

export interface PrayerEntry {
  id: string;
  text: string;
  createdAt: string;
  answered: boolean;
  answeredAt?: string;
}

export interface AppState {
  ver: string;
  compareVer: string;
  compareOpen: boolean;
  bookId: string;
  chapter: number;
  theme: ThemeMode;
  font: ReadingFont;
  fontSize: number;
  showDropCap: boolean;
  showHeadings: boolean;
  highlights: Record<string, number>;
  notes: Record<string, string>;
  favorites: Record<string, string>;
  readChapters: Record<string, string>;
  inductive: Record<string, InductiveNote>;
  plans: Record<string, { startDate: string; extraDays: number }>;
  memory: Record<string, MemoryItem>;
  streak: { count: number; lastDate: string };
  lastBackupDate?: string;
  hideBackupReminderUntil?: string;
  glossaryHints: boolean;
  reminders: ReminderSettings;
  prayers: PrayerEntry[];
}

export interface OfflinePackInfo {
  translationId: string;
  savedAt: string;
  chaptersCount: number;
  versesCount: number;
}

export interface SearchHit {
  bookId: string;
  bookIndex: number;
  chapter: number;
  verse: number;
  text: string;
  score: number;
}

export interface ShareTemplate {
  id: 'editorial' | 'olive' | 'waters' | 'linen' | 'night';
  label: string;
  gradStart: string;
  gradMid: string;
  gradEnd: string;
  fg: string;
  muted: string;
  accent: string;
}

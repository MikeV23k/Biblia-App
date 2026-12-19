import type { ChapterBlock, OfflinePackInfo, ParsedChapter, SearchHit } from '../types/bible';
import { BOOK_BY_ID, BOOKS } from '../data/books';
import { getAllChaptersForTranslation, getCachedAudioUrl, getCachedChapter, putCachedChapter, putOfflinePack } from './bibleDb';

const API_BASE = 'https://bible.helloao.org/api';
const memoryChapterCache = new Map<string, ParsedChapter>();
const memoryAudioCache = new Map<string, string | null>();
const inflightChapters = new Map<string, Promise<{ chapter: ParsedChapter; audioUrl: string | null }>>();

interface SearchRow {
  bookId: string;
  bookIndex: number;
  chapter: number;
  verse: number;
  text: string;
  norm: string;
}
const searchIndexCache = new Map<string, SearchRow[]>();

export function normalizeText(str: string): string {
  return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function cleanInlineContent(content: unknown, footnoteMap: Map<number, string>): { plain: string; notes: string[] } {
  if (!Array.isArray(content)) return { plain: typeof content === 'string' ? content : '', notes: [] };
  const parts: string[] = [];
  const notes: string[] = [];
  for (const item of content) {
    if (typeof item === 'string') parts.push(item);
    else if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>;
      if (typeof obj.text === 'string') parts.push(obj.text);
      else if (typeof obj.noteId === 'number') {
        const noteText = footnoteMap.get(obj.noteId);
        if (noteText) notes.push(noteText);
      } else if (obj.lineBreak) parts.push(' ');
    }
  }
  const plain = parts.join('').replace(/\s+/g, ' ').replace(/\s+([,.;:!?»)])/g, '$1').replace(/([¿¡(«])\s+/g, '$1').trim();
  return { plain, notes };
}

function extractFirstAudioUrl(audioLinks: unknown): string | null {
  if (!audioLinks || typeof audioLinks !== 'object') return null;
  for (const v of Object.values(audioLinks as Record<string, unknown>)) {
    if (typeof v === 'string' && v.startsWith('http')) return v;
  }
  return null;
}

function parseHelloAoChapter(translationId: string, bookId: string, chapterNum: number, rawChapter: Record<string, unknown>): ParsedChapter {
  const footnoteMap = new Map<number, string>();
  if (Array.isArray(rawChapter.footnotes)) {
    for (const fn of rawChapter.footnotes) {
      if (fn && typeof fn === 'object') {
        const f = fn as Record<string, unknown>;
        if (typeof f.noteId === 'number' && typeof f.text === 'string') footnoteMap.set(f.noteId, f.text.trim());
      }
    }
  }
  const content = Array.isArray(rawChapter.content) ? rawChapter.content : [];
  const blocks: ChapterBlock[] = [];
  const verses: Record<number, string> = {};
  let maxVerse = 0;

  for (const raw of content) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    if (item.type === 'heading' && Array.isArray(item.content)) {
      const text = item.content.map((x) => (typeof x === 'string' ? x : '')).join(' ').replace(/\s+/g, ' ').trim();
      if (text) blocks.push({ type: 'heading', text });
    } else if (item.type === 'verse' && typeof item.number === 'number') {
      const num = item.number;
      let plain = '';
      let notes: string[] = [];
      if (typeof item.text === 'string') {
        plain = item.text.replace(/\s+/g, ' ').trim();
        if (Array.isArray(item.footnotes)) {
          notes = item.footnotes.map((fn) => (typeof fn === 'string' ? fn : (fn as { text?: string })?.text || '')).filter(Boolean);
        }
      } else {
        const cleaned = cleanInlineContent(item.content, footnoteMap);
        plain = cleaned.plain;
        notes = cleaned.notes;
      }
      if (plain) {
        blocks.push({ type: 'verse', number: num, text: plain, footnotes: notes.length ? notes : undefined });
        verses[num] = plain;
        if (num > maxVerse) maxVerse = num;
      }
    }
  }
  return { translationId, bookId, chapter: chapterNum, blocks, verses, maxVerse };
}

export async function fetchChapter(translationId: string, bookId: string, chapter: number): Promise<{ chapter: ParsedChapter; audioUrl: string | null }> {
  const key = `${translationId}|${bookId}|${chapter}`;
  const mem = memoryChapterCache.get(key);
  if (mem) return { chapter: mem, audioUrl: memoryAudioCache.get(key) ?? null };
  const inflight = inflightChapters.get(key);
  if (inflight) return inflight;

  const task = (async () => {
    const cached = await getCachedChapter(translationId, bookId, chapter);
    if (cached && cached.blocks.length > 0) {
      const au = await getCachedAudioUrl(translationId, bookId, chapter);
      memoryChapterCache.set(key, cached);
      memoryAudioCache.set(key, au);
      return { chapter: cached, audioUrl: au };
    }
    const res = await fetch(`${API_BASE}/${translationId}/${bookId}/${chapter}.json`);
    if (!res.ok) throw new Error(`No se pudo cargar ${bookId} ${chapter} (${res.status})`);
    const json = (await res.json()) as Record<string, unknown>;
    const rawChapter = (json.chapter || {}) as Record<string, unknown>;
    const parsed = parseHelloAoChapter(translationId, bookId, chapter, rawChapter);
    const audioUrl = extractFirstAudioUrl(json.thisChapterAudioLinks);
    memoryChapterCache.set(key, parsed);
    memoryAudioCache.set(key, audioUrl);
    void putCachedChapter(parsed, audioUrl);
    return { chapter: parsed, audioUrl };
  })().finally(() => {
    inflightChapters.delete(key);
  });

  inflightChapters.set(key, task);
  return task;
}

export async function fetchVerseRangeText(translationId: string, bookId: string, chapter: number, vStart: number, vEnd: number = vStart): Promise<string> {
  const { chapter: ch } = await fetchChapter(translationId, bookId, chapter);
  const parts: string[] = [];
  for (let v = vStart; v <= vEnd; v++) if (ch.verses[v]) parts.push(ch.verses[v]);
  return parts.join(' ').trim();
}

export async function downloadTranslationOffline(
  translationId: string,
  onProgress?: (pct: number, label: string) => void,
  lang: 'es' | 'en' = 'es'
): Promise<OfflinePackInfo> {
  onProgress?.(5, lang === 'en' ? 'Downloading full translation…' : 'Descargando traducción completa…');
  const res = await fetch(`${API_BASE}/${translationId}/complete.simple.json`);
  if (!res.ok) {
    throw new Error(
      lang === 'en'
        ? 'Could not download translation for offline reading.'
        : 'No se pudo descargar la traducción para uso sin internet.'
    );
  }

  const contentLength = Number(res.headers.get('content-length') || 0);
  let rawText = '';
  if (res.body && contentLength > 0) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let received = 0;
    const chunks: string[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      chunks.push(decoder.decode(value, { stream: true }));
      const pct = Math.min(72, 5 + Math.round((received / contentLength) * 67));
      const mb = (received / 1024 / 1024).toFixed(1);
      onProgress?.(pct, lang === 'en' ? `Downloading (${mb} MB)…` : `Descargando (${mb} MB)…`);
    }
    chunks.push(decoder.decode());
    rawText = chunks.join('');
  } else {
    rawText = await res.text();
  }

  onProgress?.(78, lang === 'en' ? 'Preparing all 66 books…' : 'Preparando los 66 libros…');
  const data = JSON.parse(rawText) as {
    books: Array<{ id: string; chapters: Array<{ thisChapterAudioLinks?: Record<string, string>; chapter: Record<string, unknown> }> }>;
  };
  const parsedChapters: ParsedChapter[] = [];
  const audioMap: Record<string, string> = {};
  let versesCount = 0;

  for (const b of data.books) {
    if (!BOOK_BY_ID[b.id]) continue;
    for (const c of b.chapters) {
      const chNum = Number(c.chapter?.number || 0);
      if (!chNum) continue;
      const parsed = parseHelloAoChapter(translationId, b.id, chNum, c.chapter);
      parsedChapters.push(parsed);
      versesCount += Object.keys(parsed.verses).length;
      const au = extractFirstAudioUrl(c.thisChapterAudioLinks);
      const key = `${translationId}|${b.id}|${chNum}`;
      if (au) audioMap[key] = au;
      memoryChapterCache.set(key, parsed);
      memoryAudioCache.set(key, au);
    }
  }

  onProgress?.(90, lang === 'en' ? 'Saving on this device…' : 'Guardando en este dispositivo…');
  const info: OfflinePackInfo = { translationId, savedAt: new Date().toISOString(), chaptersCount: parsedChapters.length, versesCount };
  await putOfflinePack(info, parsedChapters, audioMap);
  searchIndexCache.delete(translationId);
  onProgress?.(100, lang === 'en' ? 'Ready for offline reading' : 'Listo para leer sin internet');
  return info;
}

export function clearTranslationMemoryCache(translationId: string): void {
  const prefix = `${translationId}|`;
  for (const k of [...memoryChapterCache.keys()]) if (k.startsWith(prefix)) memoryChapterCache.delete(k);
  for (const k of [...memoryAudioCache.keys()]) if (k.startsWith(prefix)) memoryAudioCache.delete(k);
  searchIndexCache.delete(translationId);
}

export function parseReferenceQuery(rawQuery: string): { bookId: string; chapter: number; verse?: number } | null {
  const cleaned = normalizeText(rawQuery).trim();
  const m = cleaned.match(/^([1-3]?\s?[a-z]+)\.?\s+(\d+)(?:[:.,]\s*(\d+))?$/);
  if (!m) return null;
  const token = m[1].replace(/\s+/g, '');
  const chapter = Number(m[2]);
  const verse = m[3] ? Number(m[3]) : undefined;
  if (!chapter || chapter < 1) return null;

  const match =
    BOOKS.find((b) => normalizeText(b.nameEs).replace(/\s+/g, '') === token) ||
    BOOKS.find((b) => normalizeText(b.nameEn).replace(/\s+/g, '') === token) ||
    BOOKS.find((b) => normalizeText(b.nameEs).replace(/\s+/g, '').startsWith(token)) ||
    BOOKS.find((b) => normalizeText(b.nameEn).replace(/\s+/g, '').startsWith(token)) ||
    BOOKS.find((b) => b.id.toLowerCase() === token);

  if (!match || chapter > match.chapters) return null;
  return { bookId: match.id, chapter, verse };
}

export async function searchInTranslation(translationId: string, query: string, scope: 'all' | 'OT' | 'NT'): Promise<{ hits: SearchHit[]; indexedChapters: number; totalMatches: number }> {
  let rows = searchIndexCache.get(translationId);
  const chapters = await getAllChaptersForTranslation(translationId);
  const indexedChapters = chapters.length;

  if (!rows || rows.length < indexedChapters * 10) {
    rows = [];
    for (const ch of chapters) {
      const meta = BOOK_BY_ID[ch.bookId];
      if (!meta) continue;
      for (const [vStr, text] of Object.entries(ch.verses)) {
        rows.push({ bookId: ch.bookId, bookIndex: meta.index, chapter: ch.chapter, verse: Number(vStr), text, norm: normalizeText(text) });
      }
    }
    searchIndexCache.set(translationId, rows);
  }

  const phrases = [...query.matchAll(/"([^"]+)"/g)].map((x) => normalizeText(x[1]).trim()).filter(Boolean);
  const words = normalizeText(query.replace(/"[^"]*"/g, ' ')).split(/\s+/).filter((w) => w.length >= 2);
  if (phrases.length === 0 && words.length === 0) return { hits: [], indexedChapters, totalMatches: 0 };

  const regexes = words.map((w) => {
    const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}${w.length < 4 ? '\\b' : ''}`);
  });
  const joined = words.join(' ');

  const hits: SearchHit[] = [];
  for (const row of rows) {
    if (scope === 'OT' && row.bookIndex >= 39) continue;
    if (scope === 'NT' && row.bookIndex < 39) continue;
    if (!phrases.every((p) => row.norm.includes(p))) continue;
    if (!regexes.every((re) => re.test(row.norm))) continue;
    const score = words.length > 1 && row.norm.includes(joined) ? 0 : 1;
    hits.push({ bookId: row.bookId, bookIndex: row.bookIndex, chapter: row.chapter, verse: row.verse, text: row.text, score });
  }
  hits.sort((a, b) => a.score - b.score || a.bookIndex - b.bookIndex || a.chapter - b.chapter || a.verse - b.verse);
  return { hits: hits.slice(0, 150), indexedChapters, totalMatches: hits.length };
}

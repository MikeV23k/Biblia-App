import type { OfflinePackInfo, ParsedChapter } from '../types/bible';

const DB_NAME = 'biblia_offline_db_v1';
const DB_VERSION = 1;
const STORE_CHAPTERS = 'chapters';
const STORE_PACKS = 'packs';
const STORE_AUDIO = 'audio_links';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_CHAPTERS)) db.createObjectStore(STORE_CHAPTERS);
      if (!db.objectStoreNames.contains(STORE_PACKS)) db.createObjectStore(STORE_PACKS, { keyPath: 'translationId' });
      if (!db.objectStoreNames.contains(STORE_AUDIO)) db.createObjectStore(STORE_AUDIO);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function chapterKey(translationId: string, bookId: string, chapter: number): string {
  return `${translationId}|${bookId}|${chapter}`;
}

export async function getCachedChapter(translationId: string, bookId: string, chapter: number): Promise<ParsedChapter | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_CHAPTERS, 'readonly');
      const req = tx.objectStore(STORE_CHAPTERS).get(chapterKey(translationId, bookId, chapter));
      req.onsuccess = () => resolve((req.result as ParsedChapter) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function putCachedChapter(parsed: ParsedChapter, audioUrl?: string | null): Promise<void> {
  try {
    const db = await openDb();
    const tx = db.transaction([STORE_CHAPTERS, STORE_AUDIO], 'readwrite');
    tx.objectStore(STORE_CHAPTERS).put(parsed, chapterKey(parsed.translationId, parsed.bookId, parsed.chapter));
    if (audioUrl) {
      tx.objectStore(STORE_AUDIO).put(audioUrl, chapterKey(parsed.translationId, parsed.bookId, parsed.chapter));
    }
  } catch {
    // Ignore
  }
}

export async function getCachedAudioUrl(translationId: string, bookId: string, chapter: number): Promise<string | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const req = tx.objectStore(STORE_AUDIO).get(chapterKey(translationId, bookId, chapter));
      req.onsuccess = () => resolve((req.result as string) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function putOfflinePack(info: OfflinePackInfo, chapters: ParsedChapter[], audioMap?: Record<string, string>): Promise<void> {
  const db = await openDb();
  const chunkSize = 150;
  for (let i = 0; i < chapters.length; i += chunkSize) {
    const slice = chapters.slice(i, i + chunkSize);
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_CHAPTERS, STORE_AUDIO], 'readwrite');
      const chStore = tx.objectStore(STORE_CHAPTERS);
      const auStore = tx.objectStore(STORE_AUDIO);
      for (const ch of slice) {
        const key = chapterKey(ch.translationId, ch.bookId, ch.chapter);
        chStore.put(ch, key);
        const au = audioMap?.[key];
        if (au) auStore.put(au, key);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PACKS, 'readwrite');
    tx.objectStore(STORE_PACKS).put(info);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listOfflinePacks(): Promise<OfflinePackInfo[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_PACKS, 'readonly');
      const req = tx.objectStore(STORE_PACKS).getAll();
      req.onsuccess = () => resolve((req.result as OfflinePackInfo[]) || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function getAllChaptersForTranslation(translationId: string): Promise<ParsedChapter[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_CHAPTERS, 'readonly');
      const store = tx.objectStore(STORE_CHAPTERS);
      const range = IDBKeyRange.bound(`${translationId}|`, `${translationId}|\uffff`);
      const req = store.getAll(range);
      req.onsuccess = () => resolve((req.result as ParsedChapter[]) || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function deleteOfflinePack(translationId: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_CHAPTERS, STORE_PACKS, STORE_AUDIO], 'readwrite');
    const range = IDBKeyRange.bound(`${translationId}|`, `${translationId}|\uffff`);
    tx.objectStore(STORE_CHAPTERS).delete(range);
    tx.objectStore(STORE_AUDIO).delete(range);
    tx.objectStore(STORE_PACKS).delete(translationId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

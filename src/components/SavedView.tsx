import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, Download, Heart, NotebookPen, Star, Trash2 } from 'lucide-react';
import { getBookName } from '../data/books';
import { tStrings } from '../data/i18n';
import { getTranslationMeta } from '../data/translations';
import { fetchVerseRangeText } from '../services/bibleApi';
import { exportBackupJson, normalizeFolderLabel } from '../services/storage';
import type { AppState } from '../types/bible';

interface SavedViewProps {
  state: AppState;
  onJump: (bookId: string, chapter: number, verse?: number) => void;
  onAddPrayer: (text: string) => void;
  onTogglePrayerAnswered: (id: string) => void;
  onDeletePrayer: (id: string) => void;
  onBackupDone: () => void;
  onToast: (msg: string) => void;
}

const HL_COLORS: Record<number, string> = {
  1: '#EACC58',
  2: '#6EC086',
  3: '#6CAAE0',
  4: '#E087A2',
};

function parseKey(key: string): { bookId: string; chapter: number; verse: number } {
  const [bookId, ch, v] = key.split(':');
  return { bookId, chapter: Number(ch), verse: Number(v) };
}

export function SavedView({
  state,
  onJump,
  onAddPrayer,
  onTogglePrayerAnswered,
  onDeletePrayer,
  onBackupDone,
  onToast,
}: SavedViewProps) {
  const [versePreviews, setVersePreviews] = useState<Record<string, string>>({});
  const [prayerDraft, setPrayerDraft] = useState('');
  const lang = getTranslationMeta(state.ver).language;
  const t = tStrings(lang);

  const folders = useMemo(() => {
    const map = new Map<string, string[]>();
    Object.entries(state.favorites).forEach(([ref, folder]) => {
      const name = normalizeFolderLabel(folder || t.defaultFolder, t.defaultFolder);
      const arr = map.get(name) || [];
      arr.push(ref);
      map.set(name, arr);
    });
    return [...map.entries()];
  }, [state.favorites, t.defaultFolder]);

  const otherMarked = useMemo(() => {
    const set = new Set([...Object.keys(state.highlights), ...Object.keys(state.notes)]);
    return [...set].filter((k) => !state.favorites[k]);
  }, [state.highlights, state.notes, state.favorites]);

  const studies = useMemo(
    () =>
      Object.entries(state.inductive).filter(([, n]) => n.o?.trim() || n.i?.trim() || n.a?.trim()),
    [state.inductive]
  );

  const allRefs = useMemo(
    () => [...Object.keys(state.favorites), ...otherMarked].slice(0, 60),
    [state.favorites, otherMarked]
  );

  useEffect(() => {
    let active = true;
    const loadPreviews = async () => {
      const pairs = await Promise.all(
        allRefs.map(async (k) => {
          const { bookId, chapter, verse } = parseKey(k);
          try {
            const text = await fetchVerseRangeText(state.ver, bookId, chapter, verse, verse);
            return [k, text] as const;
          } catch {
            return [k, ''] as const;
          }
        })
      );
      if (active) setVersePreviews(Object.fromEntries(pairs));
    };
    if (allRefs.length > 0) void loadPreviews();
    return () => {
      active = false;
    };
  }, [allRefs.join(','), state.ver]);

  const isEmpty = folders.length === 0 && otherMarked.length === 0 && studies.length === 0;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-6 sm:px-6 lg:pb-16 lg:pt-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-title text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-tight leading-tight">
            {t.savedTitle}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--mu)' }}>
            {t.savedSub}
          </p>
        </div>

        {!isEmpty && (
          <button
            onClick={() => {
              exportBackupJson(state);
              onBackupDone();
              onToast(t.toasts.backupExported);
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 text-xs font-medium"
            style={{ borderColor: 'var(--ln)', backgroundColor: 'var(--sf)' }}
          >
            <Download className="h-4 w-4" style={{ color: 'var(--ac)' }} />
            {t.exportBackup}
          </button>
        )}
      </div>

      {isEmpty ? (
        <div
          className="rounded-2xl border px-6 py-14 text-center space-y-3"
          style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
        >
          <Bookmark className="mx-auto h-7 w-7" style={{ color: 'var(--mu)' }} />
          <h2 className="font-serif-title text-lg font-semibold">{t.emptySavedTitle}</h2>
          <p className="text-sm max-w-md mx-auto leading-relaxed" style={{ color: 'var(--mu)' }}>
            {t.emptySavedDesc}
          </p>
          <button
            onClick={() => onJump(state.bookId, state.chapter)}
            className="mt-2 min-h-[44px] rounded-xl px-5 text-sm font-semibold"
            style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
          >
            {t.goToRead}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {folders.map(([folderName, refs]) => (
            <section key={folderName} className="space-y-2.5">
              <h2 className="flex items-center gap-2 font-serif-title text-lg font-semibold">
                <Star className="h-4 w-4" style={{ color: 'var(--ac)', fill: 'var(--ac)' }} />
                {folderName}
                <span className="font-sans text-xs font-normal tabular-nums" style={{ color: 'var(--mu)' }}>
                  ({refs.length})
                </span>
              </h2>
              <div className="divide-y rounded-xl border" style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}>
                {refs.map((ref) => {
                  const { bookId, chapter, verse } = parseKey(ref);
                  const hl = state.highlights[ref];
                  const note = state.notes[ref];
                  return (
                    <button
                      key={ref}
                      onClick={() => onJump(bookId, chapter, verse)}
                      className="block w-full px-5 py-4 text-left transition-colors hover:bg-[var(--sf2)]"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold mb-1" style={{ color: 'var(--ac)' }}>
                        {hl ? (
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: HL_COLORS[hl] }}
                          />
                        ) : null}
                        <span>
                          {getBookName(bookId, lang)} {chapter}:{verse}
                        </span>
                      </div>
                      {versePreviews[ref] && (
                        <p className="font-reading text-sm leading-relaxed">{versePreviews[ref]}</p>
                      )}
                      {note && (
                        <p className="mt-1.5 text-xs" style={{ color: 'var(--mu)' }}>
                          {t.notePrefix} {note}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {otherMarked.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="font-serif-title text-lg font-semibold">{t.highlightsAndNotes}</h2>
              <div className="divide-y rounded-xl border" style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}>
                {otherMarked.map((ref) => {
                  const { bookId, chapter, verse } = parseKey(ref);
                  const hl = state.highlights[ref];
                  const note = state.notes[ref];
                  return (
                    <button
                      key={ref}
                      onClick={() => onJump(bookId, chapter, verse)}
                      className="block w-full px-5 py-4 text-left transition-colors hover:bg-[var(--sf2)]"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold mb-1" style={{ color: 'var(--ac)' }}>
                        {hl ? (
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: HL_COLORS[hl] }}
                          />
                        ) : null}
                        <span>
                          {getBookName(bookId, lang)} {chapter}:{verse}
                        </span>
                      </div>
                      {versePreviews[ref] && (
                        <p className="font-reading text-sm leading-relaxed">{versePreviews[ref]}</p>
                      )}
                      {note && (
                        <p className="mt-1.5 text-xs" style={{ color: 'var(--mu)' }}>
                          {t.notePrefix} {note}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {studies.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="flex items-center gap-2 font-serif-title text-lg font-semibold">
                <NotebookPen className="h-4 w-4" style={{ color: 'var(--ac)' }} />
                {t.chapterStudies}
              </h2>
              <div className="divide-y rounded-xl border" style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}>
                {studies.map(([chKey, note]) => {
                  const [bookId, chStr] = chKey.split(':');
                  const chNum = Number(chStr);
                  return (
                    <button
                      key={chKey}
                      onClick={() => onJump(bookId, chNum)}
                      className="block w-full px-5 py-4 text-left transition-colors hover:bg-[var(--sf2)]"
                    >
                      <div className="text-xs font-semibold mb-1" style={{ color: 'var(--ac)' }}>
                        {getBookName(bookId, lang)} {chNum}
                      </div>
                      <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                        {note.a || note.i || note.o}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Private local Prayer & Gratitude journal */}
      <section className="space-y-4 border-t pt-8" style={{ borderColor: 'var(--ln)' }}>
        <div>
          <h2 className="flex items-center gap-2 font-serif-title text-xl font-semibold">
            <Heart className="h-4 w-4" style={{ color: 'var(--ac)' }} />
            {t.prayersTitle}
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--mu)' }}>
            {t.prayersSub}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = prayerDraft.trim();
            if (!trimmed) return;
            onAddPrayer(trimmed);
            setPrayerDraft('');
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={prayerDraft}
            onChange={(e) => setPrayerDraft(e.target.value)}
            placeholder={t.prayersPlaceholder}
            className="min-h-[44px] flex-1 rounded-xl border px-3.5 text-sm"
            style={{
              backgroundColor: 'var(--sf)',
              borderColor: 'var(--ln)',
              color: 'var(--ink)',
            }}
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl px-5 text-xs font-semibold whitespace-nowrap"
            style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
          >
            {t.prayersAdd}
          </button>
        </form>

        {state.prayers.length === 0 ? (
          <p className="text-xs leading-relaxed py-2" style={{ color: 'var(--mu)' }}>
            {t.prayersEmpty}
          </p>
        ) : (
          <div className="divide-y rounded-xl border" style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}>
            {state.prayers.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 px-4 py-3.5">
                <button
                  onClick={() => onTogglePrayerAnswered(item.id)}
                  className="flex flex-1 items-start gap-3 text-left"
                >
                  <span
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors"
                    style={
                      item.answered
                        ? { backgroundColor: 'var(--ok)', borderColor: 'var(--ok)', color: '#fff' }
                        : { borderColor: 'var(--ln)' }
                    }
                    aria-label={t.prayersMarkAnswered}
                  >
                    {item.answered && <Check className="h-3 w-3" />}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <p
                      className={`text-sm leading-relaxed ${item.answered ? 'line-through opacity-70' : ''}`}
                      style={{ color: 'var(--ink)' }}
                    >
                      {item.text}
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--mu)' }}>
                      {item.createdAt.slice(0, 10)}
                      {item.answered ? ` · ${t.prayersAnswered}` : ''}
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => onDeletePrayer(item.id)}
                  aria-label={t.prayersDeleteAria}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-[var(--sf2)] hover:text-[var(--err)]"
                  style={{ color: 'var(--mu)' }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Copy,
  FolderPlus,
  Headphones,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  NotebookPen,
  Star,
  X,
} from 'lucide-react';
import { getBookMeta, getBookName } from '../data/books';
import { getBookContext } from '../data/booksEn';
import { findGlossaryInText } from '../data/glossary';
import { tStrings } from '../data/i18n';
import { CROSS_REFERENCES } from '../data/studyData';
import { getTranslationMeta, getTranslationStyle, TRANSLATIONS } from '../data/translations';
import { isDefaultFolderName, normalizeFolderLabel } from '../services/storage';
import type { AppState, InductiveNote, ParsedChapter } from '../types/bible';

interface ReaderViewProps {
  state: AppState;
  chapter: ParsedChapter | null;
  compareChapter: ParsedChapter | null;
  compareError: boolean;
  loading: boolean;
  error: string | null;
  focusMode: boolean;
  audioActiveVerse: number | null;
  onRetry: () => void;
  onJump: (bookId: string, chapter: number, verse?: number) => void;
  onStep: (delta: -1 | 1) => void;
  onMarkReadAndNext: () => void;
  onToggleCompare: () => void;
  onToggleFocus: () => void;
  onChangeCompareVer: (ver: string) => void;
  onOpenAudio: () => void;
  onHighlight: (refKey: string, color: number) => void;
  onToggleFavorite: (refKey: string, folder?: string) => void;
  onSaveNote: (refKey: string, text: string) => void;
  onSaveInductive: (chKey: string, note: InductiveNote) => void;
  onAddMemory: (bookId: string, chapter: number, verse: number) => void;
  onOpenShare: (text: string, reference: string, translationShort: string) => void;
  onToast: (msg: string) => void;
}

export function ReaderView({
  state,
  chapter,
  compareChapter,
  compareError,
  loading,
  error,
  focusMode,
  audioActiveVerse,
  onRetry,
  onJump,
  onStep,
  onMarkReadAndNext,
  onToggleCompare,
  onToggleFocus,
  onChangeCompareVer,
  onOpenAudio,
  onHighlight,
  onToggleFavorite,
  onSaveNote,
  onSaveInductive,
  onAddMemory,
  onOpenShare,
  onToast,
}: ReaderViewProps) {
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  const [panelMode, setPanelMode] = useState<'none' | 'note' | 'folder' | 'glossary' | 'compare'>('none');
  const [noteDraft, setNoteDraft] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [infoOpen, setInfoOpen] = useState(state.chapter === 1);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const bookMeta = getBookMeta(state.bookId);
  const primaryTrans = getTranslationMeta(state.ver);
  const compareTrans = getTranslationMeta(state.compareVer);
  const lang = primaryTrans.language;
  const t = tStrings(lang);
  const bookCtx = getBookContext(bookMeta, lang);
  const bookDisplay = getBookName(state.bookId, lang);
  const chKey = `${state.bookId}:${state.chapter}`;
  const isRead = Boolean(state.readChapters[chKey]);
  const inductive = state.inductive[chKey] || {};

  useEffect(() => {
    setSelectedVerse(null);
    setPanelMode('none');
    setInfoOpen(state.chapter === 1);
  }, [state.bookId, state.chapter, state.ver]);

  useEffect(() => {
    if (audioActiveVerse != null) {
      const el = document.querySelector(`[data-verse="${audioActiveVerse}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [audioActiveVerse]);

  const existingFolders = useMemo(() => {
    const set = new Set<string>([t.defaultFolder]);
    Object.values(state.favorites).forEach((f) => {
      if (f) set.add(normalizeFolderLabel(f, t.defaultFolder));
    });
    return [...set];
  }, [state.favorites, t.defaultFolder]);

  const selectedRefKey = selectedVerse != null ? `${state.bookId}:${state.chapter}:${selectedVerse}` : '';
  const selectedText = selectedVerse != null ? chapter?.verses[selectedVerse] || '' : '';
  const selectedCompareText =
    selectedVerse != null ? compareChapter?.verses[selectedVerse] || '' : '';
  const selectedGlossary = useMemo(
    () => (selectedText ? findGlossaryInText(selectedText, lang) : []),
    [selectedText, lang]
  );
  const selectedCrossRefs = selectedRefKey ? CROSS_REFERENCES[selectedRefKey] || [] : [];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || selectedVerse != null) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 95 && Math.abs(dy) < 50 && !String(window.getSelection())) {
      onStep(dx < 0 ? 1 : -1);
    }
  };

  const openNoteEditor = () => {
    setNoteDraft(state.notes[selectedRefKey] || '');
    setPanelMode(panelMode === 'note' ? 'none' : 'note');
  };

  const copyVerse = () => {
    if (!selectedText || selectedVerse == null) return;
    const out = `${selectedText} — ${bookDisplay} ${state.chapter}:${selectedVerse} (${primaryTrans.shortName})`;
    navigator.clipboard
      ?.writeText(out)
      .then(() => onToast(t.toasts.copied))
      .catch(() => onToast(t.toasts.copyFailed));
  };

  const firstVerseSeenRef = false;
  let seenFirstVerse = firstVerseSeenRef;

  return (
    <div
      className={`mx-auto w-full px-4 pb-40 pt-6 sm:px-6 lg:pb-28 lg:pt-8 ${
        state.compareOpen ? 'max-w-[1060px]' : 'max-w-[720px]'
      }`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Chapter header */}
      <div className="mb-6">
        <div
          className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
          style={{ color: 'var(--mu)' }}
        >
          <span>{bookMeta.testament === 'OT' ? t.oldTestament : t.newTestament}</span>
          <span aria-hidden="true">·</span>
          <span>{bookCtx.genre}</span>
          <span aria-hidden="true">·</span>
          <span>{primaryTrans.shortName}</span>
          {isRead && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium" style={{ color: 'var(--ok)' }}>
                <Check className="h-3.5 w-3.5" /> {t.readBadge}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1
            className="font-serif-title text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.08] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            {bookDisplay}{' '}
            <span className="tabular-nums" style={{ color: 'var(--ac)' }}>
              {state.chapter}
            </span>
          </h1>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenAudio}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors hover:border-[var(--ac)] whitespace-nowrap"
              style={{ borderColor: 'var(--ln)', backgroundColor: 'var(--sf)', color: 'var(--ink)' }}
            >
              <Headphones className="h-4 w-4" style={{ color: 'var(--ac)' }} />
              {t.listen}
            </button>
            <button
              onClick={onToggleCompare}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap"
              style={
                state.compareOpen
                  ? {
                      borderColor: 'var(--ac)',
                      backgroundColor: 'var(--ac-soft)',
                      color: 'var(--ac)',
                    }
                  : {
                      borderColor: 'var(--ln)',
                      backgroundColor: 'var(--sf)',
                      color: 'var(--ink)',
                    }
              }
            >
              <Columns2 className="h-4 w-4" />
              {t.compare}
            </button>
            <button
              onClick={onToggleFocus}
              aria-label={focusMode ? t.focusModeExit : t.focusModeEnter}
              title={focusMode ? t.focusModeExit : t.focusModeEnter}
              className="inline-flex min-h-[40px] w-[40px] items-center justify-center rounded-lg border transition-colors hover:border-[var(--ac)]"
              style={
                focusMode
                  ? {
                      borderColor: 'var(--ac)',
                      backgroundColor: 'var(--ac-soft)',
                      color: 'var(--ac)',
                    }
                  : {
                      borderColor: 'var(--ln)',
                      backgroundColor: 'var(--sf)',
                      color: 'var(--ink)',
                    }
              }
            >
              {focusMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Compare selector bar */}
      {state.compareOpen && (
        <div
          className="mb-6 space-y-2 rounded-xl border px-4 py-3 text-sm"
          style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span style={{ color: 'var(--mu)' }}>
              {t.comparingWith} <strong style={{ color: 'var(--ink)' }}>{primaryTrans.shortName}</strong> {t.withLabel}
            </span>
            <select
              value={state.compareVer}
              onChange={(e) => onChangeCompareVer(e.target.value)}
              aria-label={t.compareSelectAria}
              className="min-h-[38px] rounded-lg border px-3 text-sm"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--ln)', color: 'var(--ink)' }}
            >
              {TRANSLATIONS.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.shortName} — {getTranslationStyle(tr, lang)}
                </option>
              ))}
            </select>
          </div>
          {compareError && !compareChapter && (
            <p className="text-xs font-medium" style={{ color: 'var(--err)' }}>
              {t.compareOfflineError}
            </p>
          )}
        </div>
      )}

      {/* Book context disclosure */}
      <details
        open={infoOpen}
        onToggle={(e) => setInfoOpen((e.currentTarget as HTMLDetailsElement).open)}
        className="mb-8 rounded-xl border px-4 py-3.5"
        style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium">
          <span className="inline-flex items-center gap-2">
            <BookOpen className="h-4 w-4" style={{ color: 'var(--ac)' }} />
            {t.aboutBook} {bookDisplay} · {bookCtx.period}
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${infoOpen ? 'rotate-180' : ''}`}
            style={{ color: 'var(--mu)' }}
          />
        </summary>
        <div className="mt-3.5 border-t pt-3.5 space-y-2.5 text-sm" style={{ borderColor: 'var(--ln)' }}>
          <p className="leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
            {bookCtx.whyItMatters}
          </p>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-3 pt-1">
            <div>
              <dt style={{ color: 'var(--mu)' }}>{t.author}</dt>
              <dd className="font-medium mt-0.5">{bookCtx.author}</dd>
            </div>
            <div>
              <dt style={{ color: 'var(--mu)' }}>{t.approxDate}</dt>
              <dd className="font-medium mt-0.5">{bookCtx.date}</dd>
            </div>
            <div>
              <dt style={{ color: 'var(--mu)' }}>{t.writtenFor}</dt>
              <dd className="font-medium mt-0.5">{bookCtx.audience}</dd>
            </div>
          </dl>
        </div>
      </details>

      {/* Loading / Error / Scripture Content */}
      {loading && !chapter ? (
        <div className="space-y-4 py-8">
          {[92, 84, 96, 78, 88, 70].map((w, i) => (
            <div
              key={i}
              className="h-5 animate-pulse rounded"
              style={{ width: `${w}%`, backgroundColor: 'var(--sf2)' }}
            />
          ))}
        </div>
      ) : error && !chapter ? (
        <div
          className="rounded-xl border px-6 py-10 text-center"
          style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
        >
          <p className="font-serif-title text-lg font-semibold mb-2">
            {t.couldNotOpenChapter}
          </p>
          <p className="text-sm mb-5 max-w-md mx-auto" style={{ color: 'var(--mu)' }}>
            {error}. {t.couldNotOpenChapterHint}
          </p>
          <button
            onClick={onRetry}
            className="min-h-[44px] rounded-lg px-5 text-sm font-semibold"
            style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
          >
            {t.retry}
          </button>
        </div>
      ) : chapter ? (
        <article className="space-y-1.5">
          {chapter.blocks.map((block, idx) => {
            if (block.type === 'heading') {
              if (!state.showHeadings) return null;
              return (
                <h2
                  key={`h-${idx}`}
                  className="font-serif-title pt-6 pb-2 text-lg font-semibold tracking-tight"
                  style={{ color: 'var(--ink)' }}
                >
                  {block.text}
                </h2>
              );
            }

            const vNum = block.number;
            const refKey = `${state.bookId}:${state.chapter}:${vNum}`;
            const hl = state.highlights[refKey];
            const isFav = Boolean(state.favorites[refKey]);
            const hasNote = Boolean(state.notes[refKey]);
            const isSelected = selectedVerse === vNum;
            const isAudioCurrent = audioActiveVerse === vNum;
            const cmpText = state.compareOpen ? compareChapter?.verses[vNum] : undefined;
            const useDropCap = state.showDropCap && !seenFirstVerse && !state.compareOpen && vNum === 1;
            seenFirstVerse = true;

            const verseClass = [
              'group rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer font-reading',
              hl ? `verse-hl-${hl}` : '',
              isSelected || isAudioCurrent ? 'ring-2 ring-[var(--ac)]' : 'hover:bg-[var(--sf2)]',
              useDropCap ? 'reading-dropcap' : '',
            ]
              .filter(Boolean)
              .join(' ');

            if (state.compareOpen) {
              return (
                <div
                  key={`v-${vNum}`}
                  data-verse={vNum}
                  onClick={() => {
                    setSelectedVerse(isSelected ? null : vNum);
                    setPanelMode('none');
                  }}
                  className={`grid grid-cols-1 gap-3 rounded-xl border-b py-3.5 px-2 transition-colors md:grid-cols-2 md:gap-8 cursor-pointer ${
                    hl ? `verse-hl-${hl}` : ''
                  } ${isSelected || isAudioCurrent ? 'ring-2 ring-[var(--ac)]' : 'hover:bg-[var(--sf2)]'}`}
                  style={{ borderColor: 'var(--ln)' }}
                >
                  <div className="font-reading">
                    <sup
                      className="mr-1.5 font-sans text-[0.6em] font-semibold tabular-nums"
                      style={{ color: 'var(--ac)' }}
                    >
                      {vNum}
                    </sup>
                    {block.text}
                    {isFav && (
                      <Star
                        className="ml-1.5 inline h-3.5 w-3.5 align-baseline"
                        style={{ color: 'var(--ac)', fill: 'var(--ac)' }}
                      />
                    )}
                    {hasNote && (
                      <NotebookPen
                        className="ml-1 inline h-3.5 w-3.5 align-baseline"
                        style={{ color: 'var(--mu)' }}
                      />
                    )}
                  </div>
                  <div className="font-reading md:border-l md:pl-6" style={{ borderColor: 'var(--ln)', color: 'var(--ink-soft)' }}>
                    <span
                      className="mr-2 font-sans text-[0.6em] font-semibold tracking-wide"
                      style={{ color: 'var(--mu)' }}
                    >
                      {compareTrans.shortName}
                    </span>
                    {cmpText || (compareError && !compareChapter ? '—' : loading ? t.loadingEllipsis : '—')}
                  </div>
                </div>
              );
            }

            return (
              <div key={`v-${vNum}`} data-verse={vNum}>
                <p
                  onClick={() => {
                    setSelectedVerse(isSelected ? null : vNum);
                    setPanelMode('none');
                  }}
                  className={verseClass}
                >
                  <sup
                    className="mr-1.5 font-sans text-[0.58em] font-semibold tabular-nums"
                    style={{ color: 'var(--ac)' }}
                  >
                    {vNum}
                  </sup>
                  {block.text}
                  {isFav && (
                    <Star
                      className="ml-1.5 inline h-3.5 w-3.5 align-baseline"
                      style={{ color: 'var(--ac)', fill: 'var(--ac)' }}
                    />
                  )}
                  {hasNote && (
                    <NotebookPen
                      className="ml-1 inline h-3.5 w-3.5 align-baseline"
                      style={{ color: 'var(--mu)' }}
                    />
                  )}
                </p>

                {/* Show user note subtly right below verse when selected or present */}
                {isSelected && hasNote && panelMode !== 'note' && (
                  <p
                    className="mx-2.5 mb-2 rounded-lg px-3 py-2 text-xs leading-relaxed"
                    style={{ backgroundColor: 'var(--sf)', color: 'var(--ink-soft)', border: '1px solid var(--ln)' }}
                  >
                    {state.notes[refKey]}
                  </p>
                )}

                {/* Cross-references & glossary helper when verse is tapped */}
                {isSelected && state.glossaryHints && (selectedCrossRefs.length > 0 || selectedGlossary.length > 0) && panelMode === 'none' && (
                  <div
                    className="mx-2.5 my-2 rounded-xl border p-3.5 space-y-2.5 text-xs"
                    style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
                  >
                    {selectedGlossary.length > 0 && (
                      <div>
                        <div className="font-semibold mb-1.5" style={{ color: 'var(--ink)' }}>
                          {t.explainedWords}
                        </div>
                        <div className="space-y-1.5">
                          {selectedGlossary.slice(0, 3).map((g) => (
                            <p key={g.term} className="leading-relaxed" style={{ color: 'var(--mu)' }}>
                              <strong style={{ color: 'var(--ac)' }}>{g.term}:</strong> {g.meaning}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedCrossRefs.length > 0 && (
                      <div className={selectedGlossary.length > 0 ? 'border-t pt-2.5' : ''} style={{ borderColor: 'var(--ln)' }}>
                        <div className="font-semibold mb-1.5" style={{ color: 'var(--ink)' }}>
                          {t.relatedPassages}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {selectedCrossRefs.map((cr) => (
                            <button
                              key={`${cr.bookId}:${cr.chapter}:${cr.verse}`}
                              onClick={() => onJump(cr.bookId, cr.chapter, cr.verse)}
                              className="rounded-lg border px-2.5 py-1.5 text-left font-medium transition-colors hover:border-[var(--ac)]"
                              style={{ borderColor: 'var(--ln)', color: 'var(--ac)' }}
                            >
                              {lang === 'en' ? cr.labelEn : cr.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </article>
      ) : null}

      {/* Inductive study guide */}
      {chapter && (
        <details
          className="mt-10 rounded-xl border px-4 py-3.5"
          style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
            <span className="inline-flex items-center gap-2">
              <NotebookPen className="h-4 w-4" style={{ color: 'var(--ac)' }} />
              {t.studyChapterTitle}
            </span>
            <ChevronDown className="h-4 w-4" style={{ color: 'var(--mu)' }} />
          </summary>
          <div className="mt-4 space-y-4 border-t pt-4" style={{ borderColor: 'var(--ln)' }}>
            {(
              [
                ['o', t.observe, t.observePh],
                ['i', t.interpret, t.interpretPh],
                ['a', t.apply, t.applyPh],
              ] as const
            ).map(([field, label, placeholder]) => (
              <label key={field} className="block text-sm font-medium">
                {label}
                <textarea
                  rows={2}
                  value={inductive[field] || ''}
                  onChange={(e) =>
                    onSaveInductive(chKey, { ...inductive, [field]: e.target.value })
                  }
                  placeholder={placeholder}
                  className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm font-normal leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--ln)',
                    color: 'var(--ink)',
                  }}
                />
              </label>
            ))}
          </div>
        </details>
      )}

      {/* Chapter navigation footer */}
      <div className="mt-8 flex items-center gap-3">
        <button
          onClick={() => onStep(-1)}
          className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border px-4 text-sm font-medium transition-colors hover:border-[var(--ac)] whitespace-nowrap"
          style={{ borderColor: 'var(--ln)', backgroundColor: 'var(--sf)', color: 'var(--ink)' }}
        >
          <ChevronLeft className="h-4 w-4" />
          {t.prev}
        </button>

        <button
          onClick={onMarkReadAndNext}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors"
          style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
        >
          <Check className="h-4 w-4" />
          <span>{isRead ? t.readNext : t.markReadNext}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Verse attribution micro note */}
      <p className="mt-6 text-center text-xs" style={{ color: 'var(--mu)' }}>
        {primaryTrans.attribution}
      </p>

      {/* Floating verse action bar */}
      {selectedVerse != null && (
        <div
          className={`fixed left-0 right-0 z-30 border-t px-4 py-3 shadow-lg ${
            focusMode ? 'bottom-0 lg:left-0' : 'bottom-[64px] lg:bottom-0 lg:left-[236px]'
          }`}
          style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
        >
          <div className="mx-auto max-w-2xl space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-serif-title text-sm font-semibold">
                {bookDisplay} {state.chapter}:{selectedVerse}
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4].map((n) => {
                  const swatches: Record<number, string> = {
                    1: '#EACC58',
                    2: '#6EC086',
                    3: '#6CAAE0',
                    4: '#E087A2',
                  };
                  const active = state.highlights[selectedRefKey] === n;
                  return (
                    <button
                      key={n}
                      onClick={() => onHighlight(selectedRefKey, active ? 0 : n)}
                      className={`h-7 w-7 rounded-full border transition-transform ${
                        active ? 'scale-110 ring-2 ring-[var(--ink)]' : 'border-black/15'
                      }`}
                      style={{ backgroundColor: swatches[n] }}
                      aria-label={`${t.highlightColor} ${n}`}
                    />
                  );
                })}
                <button
                  onClick={() => setSelectedVerse(null)}
                  className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--sf2)]"
                  aria-label={t.closeActions}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                onClick={() => onToggleFavorite(selectedRefKey)}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap"
                style={{
                  borderColor: state.favorites[selectedRefKey] ? 'var(--ac)' : 'var(--ln)',
                  color: state.favorites[selectedRefKey] ? 'var(--ac)' : 'var(--ink)',
                }}
              >
                <Star
                  className="h-3.5 w-3.5"
                  style={state.favorites[selectedRefKey] ? { fill: 'var(--ac)' } : undefined}
                />
                {state.favorites[selectedRefKey] ? t.saved : t.save}
              </button>

              <button
                onClick={() => setPanelMode(panelMode === 'folder' ? 'none' : 'folder')}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap"
                style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}
              >
                <FolderPlus className="h-3.5 w-3.5" />
                {t.folder}
              </button>

              <button
                onClick={openNoteEditor}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap"
                style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}
              >
                <NotebookPen className="h-3.5 w-3.5" />
                {t.note}
              </button>

              <button
                onClick={() => {
                  onOpenShare(
                    selectedText,
                    `${bookDisplay} ${state.chapter}:${selectedVerse}`,
                    primaryTrans.shortName
                  );
                }}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap"
                style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                {t.image}
              </button>

              <button
                onClick={() => {
                  onAddMemory(state.bookId, state.chapter, selectedVerse);
                }}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap"
                style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}
              >
                <Brain className="h-3.5 w-3.5" />
                {t.memorize}
              </button>

              <button
                onClick={copyVerse}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap"
                style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}
              >
                <Copy className="h-3.5 w-3.5" />
                {t.copy}
              </button>
            </div>

            {panelMode === 'note' && (
              <div className="space-y-2 pt-1">
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder={t.notePh}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--ln)',
                    color: 'var(--ink)',
                  }}
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setPanelMode('none')}
                    className="min-h-[38px] rounded-lg border px-3 text-xs font-medium"
                    style={{ borderColor: 'var(--ln)' }}
                  >
                    {t.cancel}
                  </button>
                  <button
                    onClick={() => {
                      onSaveNote(selectedRefKey, noteDraft.trim());
                      setPanelMode('none');
                      onToast(t.toasts.noteSaved);
                    }}
                    className="min-h-[38px] rounded-lg px-4 text-xs font-semibold"
                    style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
                  >
                    {t.saveNote}
                  </button>
                </div>
              </div>
            )}

            {panelMode === 'folder' && (
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {existingFolders.map((f) => {
                    const currentFolder = state.favorites[selectedRefKey] || '';
                    const isSelectedFolder =
                      currentFolder === f ||
                      (isDefaultFolderName(currentFolder) && isDefaultFolderName(f));
                    return (
                      <button
                        key={f}
                        onClick={() => {
                          onToggleFavorite(selectedRefKey, f);
                          setPanelMode('none');
                          onToast(t.toasts.savedIn(f));
                        }}
                        className="min-h-[36px] rounded-lg border px-3 text-xs font-medium hover:border-[var(--ac)]"
                        style={{
                          borderColor: isSelectedFolder ? 'var(--ac)' : 'var(--ln)',
                          color: isSelectedFolder ? 'var(--ac)' : 'var(--ink)',
                        }}
                      >
                        {f}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder={t.newFolderPh}
                    className="flex-1 rounded-lg border px-3 py-1.5 text-sm"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor: 'var(--ln)',
                      color: 'var(--ink)',
                    }}
                  />
                  <button
                    onClick={() => {
                      const trimmed = newFolderName.trim();
                      if (!trimmed) return;
                      onToggleFavorite(selectedRefKey, trimmed);
                      setNewFolderName('');
                      setPanelMode('none');
                      onToast(t.toasts.savedIn(trimmed));
                    }}
                    className="min-h-[38px] rounded-lg px-4 text-xs font-semibold"
                    style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
                  >
                    {t.create}
                  </button>
                </div>
              </div>
            )}

            {state.compareOpen && selectedCompareText && (
              <p
                className="rounded-lg px-3 py-2 text-xs leading-relaxed"
                style={{ backgroundColor: 'var(--bg)', color: 'var(--ink-soft)' }}
              >
                <strong style={{ color: 'var(--ac)' }}>{compareTrans.shortName}:</strong>{' '}
                {selectedCompareText}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

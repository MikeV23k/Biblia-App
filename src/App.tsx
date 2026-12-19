/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronDown,
  Download,
  GraduationCap,
  Minimize2,
  Search,
  Settings,
  Sun,
  WifiOff,
} from 'lucide-react';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { BookPicker } from './components/BookPicker';
import { LearnView } from './components/LearnView';
import { ReaderView } from './components/ReaderView';
import { SavedView } from './components/SavedView';
import { SearchView } from './components/SearchView';
import type { ExploreSubTab } from './components/SearchView';
import { SettingsDrawer } from './components/SettingsDrawer';
import { ShareStudioModal } from './components/ShareStudioModal';
import { TodayView } from './components/TodayView';
import { BOOKS, getBookMeta, getBookName } from './data/books';
import { tStrings } from './data/i18n';
import { getTranslationMeta, TRANSLATIONS } from './data/translations';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';
import { fetchChapter } from './services/bibleApi';
import { listOfflinePacks } from './services/bibleDb';
import {
  maybeSendBrowserNotification,
  pickBlessing,
  shouldShowGentleBlessing,
} from './services/reminders';
import {
  bumpStreak,
  defaultState,
  loadState,
  MEMORY_INTERVALS,
  saveState,
  todayYmd,
} from './services/storage';
import type {
  AppState,
  InductiveNote,
  NavTab,
  OfflinePackInfo,
  ParsedChapter,
} from './types/bible';

const NAV_ITEMS: Array<{ id: NavTab; icon: typeof BookOpen }> = [
  { id: 'leer', icon: BookOpen },
  { id: 'hoy', icon: Sun },
  { id: 'buscar', icon: Search },
  { id: 'aprender', icon: GraduationCap },
  { id: 'guardados', icon: Bookmark },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('leer');
  const [exploreInitialTab, setExploreInitialTab] = useState<ExploreSubTab | undefined>(undefined);
  const [focusMode, setFocusMode] = useState(false);
  const [blessingPreview, setBlessingPreview] = useState(false);

  const [chapter, setChapter] = useState<ParsedChapter | null>(null);
  const [compareChapter, setCompareChapter] = useState<ParsedChapter | null>(null);
  const [compareError, setCompareError] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [audioActiveVerse, setAudioActiveVerse] = useState<number | null>(null);
  const [offlinePacks, setOfflinePacks] = useState<OfflinePackInfo[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const [shareState, setShareState] = useState<{
    open: boolean;
    text: string;
    reference: string;
    translationShort: string;
  }>({ open: false, text: '', reference: '', translationShort: 'ONBV' });

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist state
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync theme, font, and font-size CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.theme);
    const scaleFactor = state.font === 'EB Garamond' ? 1.1 : 1;
    root.style.setProperty('--ff-read', `'${state.font}', Georgia, serif`);
    root.style.setProperty('--fs-read', `${Math.round(state.fontSize * scaleFactor)}px`);
  }, [state.theme, state.font, state.fontSize]);

  const transMeta = getTranslationMeta(state.ver);
  const lang = transMeta.language;
  const t = tStrings(lang);

  // Sync HTML lang attribute, title, and social meta tags with active Bible language
  useEffect(() => {
    document.documentElement.lang = lang;
    const pageTitle =
      lang === 'en'
        ? 'Bible · Free Reading & Study in English & Spanish'
        : 'Biblia · Lectura y estudio gratis en español e inglés';
    const pageDescription =
      lang === 'en'
        ? 'Read the Bible free with no ads or trackers. Open English and Spanish translations, verse comparison, audio, plans, atlas, and offline notes.'
        : 'Lee la Biblia gratis, sin anuncios ni rastreadores. Traducciones en español e inglés, comparador, audio, planes, atlas y notas sin internet.';
    document.title = pageTitle;
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', pageDescription);
    setMeta('meta[property="og:title"]', pageTitle);
    setMeta('meta[property="og:description"]', pageDescription);
    setMeta('meta[name="twitter:title"]', pageTitle);
    setMeta('meta[name="twitter:description"]', pageDescription);
    setMeta('meta[property="og:locale"]', lang === 'en' ? 'en_US' : 'es_ES');
    setMeta('meta[property="og:locale:alternate"]', lang === 'en' ? 'es_ES' : 'en_US');
  }, [lang, t.appTitle]);

  const refreshPacks = useCallback(async () => {
    const packs = await listOfflinePacks();
    setOfflinePacks(packs);
  }, []);

  useEffect(() => {
    void refreshPacks();
  }, [refreshPacks]);

  // Handle PWA shortcut query params (?tab=hoy&focus=plan or ?tab=buscar&sub=atlas)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    const subParam = params.get('sub');
    const focusParam = params.get('focus');

    if (tabParam === 'leer' || tabParam === 'hoy' || tabParam === 'buscar' || tabParam === 'aprender' || tabParam === 'guardados') {
      setActiveTab(tabParam);
    }
    if (tabParam === 'buscar' && (subParam === 'buscar' || subParam === 'temas' || subParam === 'linea' || subParam === 'atlas')) {
      setExploreInitialTab(subParam);
    }
    if (tabParam === 'hoy' && (focusParam === 'daily' || focusParam === 'plan')) {
      setTimeout(() => {
        document.getElementById(`today-${focusParam}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 280);
    }
  }, []);

  // Subtle max-once-per-day browser notification if user opted in
  useEffect(() => {
    if (!shouldShowGentleBlessing(state)) return;
    if (!state.reminders?.browserNotify) return;
    const blessing = pickBlessing(state, lang);
    const sent = maybeSendBrowserNotification(blessing, state.reminders);
    if (sent) {
      setState((prev) => ({
        ...prev,
        reminders: { ...prev.reminders, lastNotifiedDate: todayYmd() },
      }));
    }
  }, [state.reminders?.enabled, state.reminders?.browserNotify, lang]);

  // Load primary chapter
  const loadPrimary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchChapter(state.ver, state.bookId, state.chapter);
      setChapter(res.chapter);
      setAudioUrl(res.audioUrl);
    } catch (e) {
      setError((e as Error)?.message || (lang === 'en' ? 'Connection error' : 'Error de conexión'));
      setChapter(null);
      setAudioUrl(null);
    } finally {
      setLoading(false);
    }
  }, [state.ver, state.bookId, state.chapter, lang]);

  useEffect(() => {
    void loadPrimary();
  }, [loadPrimary]);

  // Load comparison chapter when comparator is open
  useEffect(() => {
    if (!state.compareOpen) {
      setCompareChapter(null);
      setCompareError(false);
      return;
    }
    let active = true;
    setCompareError(false);
    fetchChapter(state.compareVer, state.bookId, state.chapter)
      .then((res) => {
        if (active) {
          setCompareChapter(res.chapter);
          setCompareError(false);
        }
      })
      .catch(() => {
        if (active) {
          setCompareChapter(null);
          setCompareError(true);
        }
      });
    return () => {
      active = false;
    };
  }, [state.compareOpen, state.compareVer, state.bookId, state.chapter]);

  const updateState = useCallback((patch: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const jumpTo = useCallback((bookId: string, chapterNum: number, verse?: number) => {
    setState((prev) => ({ ...prev, bookId, chapter: chapterNum }));
    setActiveTab('leer');
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (verse != null) {
      setTimeout(() => {
        const el = document.querySelector(`[data-verse="${verse}"]`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 360);
    }
  }, []);

  const stepChapter = useCallback(
    (delta: -1 | 1) => {
      const current = getBookMeta(state.bookId);
      let nextBookIdx = current.index;
      let nextCh = state.chapter + delta;
      if (nextCh < 1) {
        if (nextBookIdx === 0) return;
        nextBookIdx -= 1;
        nextCh = BOOKS[nextBookIdx].chapters;
      } else if (nextCh > current.chapters) {
        if (nextBookIdx >= BOOKS.length - 1) return;
        nextBookIdx += 1;
        nextCh = 1;
      }
      jumpTo(BOOKS[nextBookIdx].id, nextCh);
    },
    [state.bookId, state.chapter, jumpTo]
  );

  // Desktop arrow key navigation & Escape to exit focus reading mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focusMode) {
        setFocusMode(false);
        return;
      }
      if (activeTab !== 'leer' || pickerOpen || settingsOpen || shareState.open) return;
      const tag = (e.target as HTMLElement)?.tagName || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (e.key === 'ArrowRight') stepChapter(1);
      if (e.key === 'ArrowLeft') stepChapter(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTab, focusMode, pickerOpen, settingsOpen, shareState.open, stepChapter]);

  const handleMarkReadAndNext = () => {
    const key = `${state.bookId}:${state.chapter}`;
    const today = todayYmd();
    setState((prev) => ({
      ...prev,
      readChapters: { ...prev.readChapters, [key]: today },
      streak: bumpStreak(prev.streak),
    }));
    showToast(t.toasts.chapterRead);
    stepChapter(1);
  };

  const handleHighlight = (refKey: string, color: number) => {
    setState((prev) => {
      const next = { ...prev.highlights };
      if (color === 0) delete next[refKey];
      else next[refKey] = color;
      return { ...prev, highlights: next };
    });
  };

  const handleToggleFavorite = (refKey: string, folder?: string) => {
    setState((prev) => {
      const next = { ...prev.favorites };
      if (folder) {
        next[refKey] = folder;
      } else if (next[refKey]) {
        delete next[refKey];
      } else {
        next[refKey] = t.defaultFolder;
      }
      return { ...prev, favorites: next };
    });
  };

  const handleSaveNote = (refKey: string, text: string) => {
    setState((prev) => {
      const next = { ...prev.notes };
      if (!text) delete next[refKey];
      else next[refKey] = text;
      return { ...prev, notes: next };
    });
  };

  const handleSaveInductive = (chKey: string, note: InductiveNote) => {
    setState((prev) => ({
      ...prev,
      inductive: { ...prev.inductive, [chKey]: note },
    }));
  };

  const handleAddMemory = (
    bookId: string,
    chapterNum: number,
    vStart: number,
    vEnd = vStart
  ) => {
    const ref = `${bookId}:${chapterNum}:${vStart}-${vEnd}`;
    setState((prev) => {
      if (prev.memory[ref]) {
        showToast(t.toasts.alreadyMemorizing);
        return prev;
      }
      showToast(t.toasts.addedTomorrow);
      return {
        ...prev,
        memory: {
          ...prev.memory,
          [ref]: {
            ref,
            bookId,
            chapter: chapterNum,
            vStart,
            vEnd,
            stage: 0,
            due: todayYmd(1),
            translationId: prev.ver,
          },
        },
      };
    });
  };

  const handleReviewMemory = (ref: string, outcome: 'ok' | 'tomorrow' | 'remove') => {
    setState((prev) => {
      const next = { ...prev.memory };
      const item = next[ref];
      if (!item) return prev;
      if (outcome === 'remove') {
        delete next[ref];
      } else if (outcome === 'tomorrow') {
        next[ref] = { ...item, stage: 0, due: todayYmd(1) };
      } else {
        const nextStage = Math.min(item.stage + 1, MEMORY_INTERVALS.length - 1);
        next[ref] = { ...item, stage: nextStage, due: todayYmd(MEMORY_INTERVALS[nextStage]) };
      }
      return { ...prev, memory: next };
    });
  };

  const currentBookDisplay = getBookName(state.bookId, lang);
  const inFocus = activeTab === 'leer' && focusMode;

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}>
      {/* Desktop Left Navigation Rail */}
      {!inFocus && (
      <aside
        className="fixed bottom-0 left-0 top-0 z-30 hidden w-[236px] flex-col justify-between border-r px-4 py-6 lg:flex"
        style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
      >
        <div className="space-y-8">
          <div className="px-2">
            <span className="font-serif-title text-xl font-semibold tracking-tight whitespace-nowrap">
              {t.brand}
            </span>
          </div>

          <nav className="space-y-1" aria-label={t.brand}>
            {NAV_ITEMS.map(({ id, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    setActiveTab(id);
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors whitespace-nowrap"
                  style={
                    active
                      ? { backgroundColor: 'var(--ac-soft)', color: 'var(--ac)' }
                      : { color: 'var(--mu)' }
                  }
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span>{t.nav[id]}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t pt-4" style={{ borderColor: 'var(--ln)' }}>
          {!isInstalled && isInstallable && (
            <button
              onClick={() => void install()}
              className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold"
              style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
            >
              <Download className="h-4 w-4 shrink-0" />
              {t.installApp}
            </button>
          )}
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-xs font-medium hover:bg-[var(--sf2)]"
            style={{ color: 'var(--mu)' }}
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span>{t.settingsBtn}</span>
          </button>
        </div>
      </aside>
      )}

      {/* Main layout column */}
      <div className={inFocus ? '' : 'lg:pl-[236px]'}>
        {/* Clean compact sticky top bar */}
        {!inFocus && (
        <header
          className="pt-safe sticky top-0 z-20 flex h-[56px] items-center justify-between gap-3 border-b px-4 backdrop-blur-md sm:px-6"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg) 90%, transparent)',
            borderColor: 'var(--ln)',
          }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              onClick={() => setPickerOpen(true)}
              className="inline-flex min-h-[40px] max-w-[200px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold transition-colors hover:bg-[var(--sf2)] sm:max-w-xs"
              aria-label={t.chooseBookAria}
            >
              <span className="font-serif-title truncate">
                {currentBookDisplay} {state.chapter}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0" style={{ color: 'var(--mu)' }} />
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={state.ver}
              onChange={(e) => updateState({ ver: e.target.value })}
              aria-label={t.chooseTranslationAria}
              className="min-h-[38px] max-w-[120px] rounded-lg border px-2 text-xs font-medium sm:max-w-[170px]"
              style={{
                backgroundColor: 'var(--sf)',
                borderColor: 'var(--ln)',
                color: 'var(--ink)',
              }}
            >
              {TRANSLATIONS.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.shortName} ({tr.language.toUpperCase()})
                </option>
              ))}
            </select>

            <button
              onClick={() => setSettingsOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-[var(--sf2)] lg:hidden"
              aria-label={t.settingsAria}
            >
              <Settings className="h-[18px] w-[18px]" />
            </button>
          </div>
        </header>
        )}

        {/* Floating exit button for distraction-free focus reading mode */}
        {inFocus && (
          <button
            onClick={() => setFocusMode(false)}
            aria-label={t.focusModeExit}
            className="fixed right-4 top-4 z-30 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium shadow-md backdrop-blur-md"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--sf) 92%, transparent)',
              borderColor: 'var(--ln)',
              color: 'var(--ink)',
            }}
          >
            <Minimize2 className="h-3.5 w-3.5" style={{ color: 'var(--ac)' }} />
            <span>{t.focusModeExit}</span>
          </button>
        )}

        {/* Subtle offline connectivity notice */}
        {!isOnline && (
          <div
            className="flex items-center justify-center gap-2 border-b px-4 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--sf2)',
              borderColor: 'var(--ln)',
              color: 'var(--ink-soft)',
            }}
          >
            <WifiOff className="h-3.5 w-3.5" style={{ color: 'var(--ac)' }} />
            {t.offlineBanner}
          </div>
        )}

        {/* Active View */}
        <main>
          {activeTab === 'leer' && (
            <ReaderView
              state={state}
              chapter={chapter}
              compareChapter={compareChapter}
              compareError={compareError}
              loading={loading}
              error={error}
              focusMode={inFocus}
              audioActiveVerse={audioActiveVerse}
              onRetry={() => void loadPrimary()}
              onJump={jumpTo}
              onStep={stepChapter}
              onMarkReadAndNext={handleMarkReadAndNext}
              onToggleCompare={() =>
                updateState({ compareOpen: !state.compareOpen })
              }
              onToggleFocus={() => setFocusMode((f) => !f)}
              onChangeCompareVer={(ver) => updateState({ compareVer: ver })}
              onOpenAudio={() => setAudioOpen(true)}
              onHighlight={handleHighlight}
              onToggleFavorite={handleToggleFavorite}
              onSaveNote={handleSaveNote}
              onSaveInductive={handleSaveInductive}
              onAddMemory={(b, c, v) => handleAddMemory(b, c, v, v)}
              onOpenShare={(text, reference, translationShort) =>
                setShareState({ open: true, text, reference, translationShort })
              }
              onToast={showToast}
            />
          )}

          {activeTab === 'hoy' && (
            <TodayView
              state={state}
              forceBlessingPreview={blessingPreview}
              onDismissBlessing={(wasPreview) => {
                setBlessingPreview(false);
                if (!wasPreview) {
                  setState((prev) => ({
                    ...prev,
                    reminders: { ...prev.reminders, lastDismissedDate: todayYmd() },
                  }));
                }
              }}
              onJump={jumpTo}
              onStartPlan={(id) =>
                setState((prev) => ({
                  ...prev,
                  plans: {
                    ...prev.plans,
                    [id]: { startDate: todayYmd(), extraDays: 0 },
                  },
                }))
              }
              onLeavePlan={(id) =>
                setState((prev) => {
                  const next = { ...prev.plans };
                  delete next[id];
                  return { ...prev, plans: next };
                })
              }
              onExtendPlan={(id, add) =>
                setState((prev) => {
                  const existing = prev.plans[id];
                  if (!existing) return prev;
                  return {
                    ...prev,
                    plans: {
                      ...prev.plans,
                      [id]: {
                        ...existing,
                        extraDays: (existing.extraDays || 0) + add,
                      },
                    },
                  };
                })
              }
              onAddMemory={handleAddMemory}
              onReviewMemory={handleReviewMemory}
              onOpenShare={(text, reference, translationShort) =>
                setShareState({ open: true, text, reference, translationShort })
              }
              onOpenBackup={() => setSettingsOpen(true)}
              onDismissBackupReminder={() =>
                updateState({ hideBackupReminderUntil: todayYmd(7) })
              }
            />
          )}

          {activeTab === 'buscar' && (
            <SearchView
              state={state}
              offlinePacks={offlinePacks}
              initialTab={exploreInitialTab}
              onJump={jumpTo}
              onOpenDownloads={() => setSettingsOpen(true)}
            />
          )}

          {activeTab === 'aprender' && (
            <LearnView state={state} onJump={jumpTo} />
          )}

          {activeTab === 'guardados' && (
            <SavedView
              state={state}
              onJump={jumpTo}
              onAddPrayer={(text) =>
                setState((prev) => ({
                  ...prev,
                  prayers: [
                    {
                      id: `p-${Date.now()}`,
                      text,
                      createdAt: new Date().toISOString(),
                      answered: false,
                    },
                    ...prev.prayers,
                  ],
                }))
              }
              onTogglePrayerAnswered={(id) =>
                setState((prev) => ({
                  ...prev,
                  prayers: prev.prayers.map((p) =>
                    p.id === id
                      ? {
                          ...p,
                          answered: !p.answered,
                          answeredAt: !p.answered ? new Date().toISOString() : undefined,
                        }
                      : p
                  ),
                }))
              }
              onDeletePrayer={(id) =>
                setState((prev) => ({
                  ...prev,
                  prayers: prev.prayers.filter((p) => p.id !== id),
                }))
              }
              onBackupDone={() => updateState({ lastBackupDate: todayYmd() })}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Audio player bar */}
      <AudioPlayerBar
        open={audioOpen}
        chapter={chapter}
        bookName={currentBookDisplay}
        language={transMeta.language}
        mp3Url={audioUrl}
        onActiveVerseChange={setAudioActiveVerse}
        onClose={() => setAudioOpen(false)}
      />

      {/* Mobile Bottom Tab Bar */}
      {!inFocus && (
      <nav
        className="pb-safe fixed bottom-0 left-0 right-0 z-20 grid h-[64px] grid-cols-5 border-t backdrop-blur-md lg:hidden"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--sf) 94%, transparent)',
          borderColor: 'var(--ln)',
        }}
        aria-label={t.brand}
      >
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => {
                setActiveTab(id);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors"
              style={{ color: active ? 'var(--ac)' : 'var(--mu)' }}
            >
              <Icon className="h-[20px] w-[20px]" />
              <span>{t.nav[id]}</span>
            </button>
          );
        })}
      </nav>
      )}

      {/* Modals & Drawers */}
      <BookPicker
        open={pickerOpen}
        currentBookId={state.bookId}
        currentChapter={state.chapter}
        language={lang}
        onSelect={(b, c) => jumpTo(b, c)}
        onClose={() => setPickerOpen(false)}
      />

      <SettingsDrawer
        open={settingsOpen}
        state={state}
        offlinePacks={offlinePacks}
        onRefreshPacks={refreshPacks}
        onUpdateState={updateState}
        onRestoreBackup={(next) => setState(next)}
        onResetReadChapters={() => {
          setState((prev) => ({ ...prev, readChapters: {} }));
          showToast(t.toasts.resetReadDone);
        }}
        onResetPlansAndMemory={() => {
          setState((prev) => ({
            ...prev,
            plans: {},
            memory: {},
            streak: { count: 0, lastDate: '' },
          }));
          showToast(t.toasts.resetPlansDone);
        }}
        onResetAll={() => {
          setState(defaultState());
          showToast(t.toasts.resetAllDone);
        }}
        onPreviewBlessing={() => {
          setBlessingPreview(true);
          setActiveTab('hoy');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onClose={() => setSettingsOpen(false)}
        onToast={showToast}
      />

      <ShareStudioModal
        open={shareState.open}
        verseText={shareState.text}
        reference={shareState.reference}
        translationShort={shareState.translationShort}
        language={lang}
        onClose={() => setShareState((s) => ({ ...s, open: false }))}
        onToast={showToast}
      />

      {/* Quiet Toast */}
      {toast && (
        <div
          className="fixed bottom-[84px] left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-medium shadow-lg whitespace-nowrap lg:bottom-6"
          style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

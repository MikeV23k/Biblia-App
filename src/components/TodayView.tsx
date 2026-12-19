import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Brain,
  Check,
  ChevronRight,
  Flame,
  Image as ImageIcon,
  ShieldAlert,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { BOOKS, getBookName } from '../data/books';
import { tStrings } from '../data/i18n';
import { getDailyVerseRef, READING_PLANS, START_HERE_GUIDES } from '../data/studyData';
import { getTranslationMeta } from '../data/translations';
import { fetchVerseRangeText } from '../services/bibleApi';
import { pickBlessing, shouldShowGentleBlessing } from '../services/reminders';
import {
  daysBetween,
  getActiveStreak,
  needsBackupReminder,
  todayYmd,
} from '../services/storage';
import type { AppState, MemoryItem } from '../types/bible';

interface TodayViewProps {
  state: AppState;
  forceBlessingPreview?: boolean;
  onDismissBlessing: (wasPreview: boolean) => void;
  onJump: (bookId: string, chapter: number, verse?: number) => void;
  onStartPlan: (planId: string) => void;
  onLeavePlan: (planId: string) => void;
  onExtendPlan: (planId: string, extraDays: number) => void;
  onAddMemory: (bookId: string, chapter: number, vStart: number, vEnd: number) => void;
  onReviewMemory: (ref: string, outcome: 'ok' | 'tomorrow' | 'remove') => void;
  onOpenShare: (text: string, reference: string, translationShort: string) => void;
  onOpenBackup: () => void;
  onDismissBackupReminder: () => void;
}

export function TodayView({
  state,
  forceBlessingPreview = false,
  onDismissBlessing,
  onJump,
  onStartPlan,
  onLeavePlan,
  onExtendPlan,
  onAddMemory,
  onReviewMemory,
  onOpenShare,
  onOpenBackup,
  onDismissBackupReminder,
}: TodayViewProps) {
  const dailyRef = useMemo(() => getDailyVerseRef(), []);
  const trans = getTranslationMeta(state.ver);
  const lang = trans.language;
  const t = tStrings(lang);
  const [dailyText, setDailyText] = useState('');
  const [revealMem, setRevealMem] = useState(false);
  const [memText, setMemText] = useState('');
  const [scrambleMode, setScrambleMode] = useState(false);
  const [scramblePicked, setScramblePicked] = useState<number[]>([]);
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const [blessingOffset, setBlessingOffset] = useState(0);

  const today = todayYmd();
  const dailyLabel = `${getBookName(dailyRef.bookId, lang)} ${dailyRef.chapter}:${
    dailyRef.vStart
  }${dailyRef.vEnd > dailyRef.vStart ? `–${dailyRef.vEnd}` : ''}`;

  useEffect(() => {
    let active = true;
    fetchVerseRangeText(state.ver, dailyRef.bookId, dailyRef.chapter, dailyRef.vStart, dailyRef.vEnd)
      .then((txt) => {
        if (active) setDailyText(txt);
      })
      .catch(() => {
        if (active) setDailyText(t.openInReaderHint);
      });
    return () => {
      active = false;
    };
  }, [state.ver, dailyRef, t.openInReaderHint]);

  const dueMemory: MemoryItem[] = useMemo(
    () => Object.values(state.memory).filter((m) => m.due <= today),
    [state.memory, today]
  );
  const currentMem = dueMemory[0] || null;

  useEffect(() => {
    setRevealMem(false);
    setScrambleMode(false);
    setScramblePicked([]);
    if (!currentMem) {
      setMemText('');
      return;
    }
    let active = true;
    fetchVerseRangeText(
      state.ver,
      currentMem.bookId,
      currentMem.chapter,
      currentMem.vStart,
      currentMem.vEnd
    )
      .then((t) => {
        if (active) setMemText(t);
      })
      .catch(() => {
        if (active) setMemText('');
      });
    return () => {
      active = false;
    };
  }, [currentMem?.ref, state.ver]);

  // Split verse into chunks for word-order practice
  const scrambleChunks = useMemo(() => {
    if (!memText) return [];
    const words = memText.split(/\s+/).filter(Boolean);
    const chunkSize = words.length > 18 ? 3 : 2;
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      chunks.push(words.slice(i, i + chunkSize).join(' '));
    }
    return chunks.map((text, idx) => ({ text, idx }));
  }, [memText]);

  const shuffledIndices = useMemo(() => {
    const arr = scrambleChunks.map((c) => c.idx);
    // Deterministic shuffle per ref so UI stays calm
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (i * 7 + (currentMem?.ref.length || 3)) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [scrambleChunks, currentMem?.ref]);

  const scrambleCorrect =
    scramblePicked.length === scrambleChunks.length &&
    scramblePicked.every((v, i) => v === i);

  const showBackupBanner = needsBackupReminder(state);
  const totalRead = Object.keys(state.readChapters).length;
  const activeStreak = getActiveStreak(state.streak);
  const showBlessing = forceBlessingPreview || shouldShowGentleBlessing(state);
  const blessing = useMemo(
    () => (showBlessing ? pickBlessing(state, lang, blessingOffset) : null),
    [showBlessing, state, lang, blessingOffset]
  );

  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:pb-16 lg:pt-8 space-y-10">
      {/* Page header with gentle live streak */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-title text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-tight leading-tight">
            {t.todayTitle}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--mu)' }}>
            {t.todaySubtitle}
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs" style={{ color: 'var(--mu)' }}>
          <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
            <Flame className="h-4 w-4" style={{ color: activeStreak > 0 ? 'var(--ac)' : 'var(--mu)' }} />
            {activeStreak} {activeStreak === 1 ? t.streakOne : t.streakMany}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{totalRead} {t.chaptersRead}</span>
        </div>
      </div>

      {/* Calm, dismissible gentle blessing / reminder card */}
      {blessing && (
        <section
          className="rounded-2xl border p-5 sm:p-6 space-y-3"
          style={{
            backgroundColor: 'var(--ac-soft)',
            borderColor: 'color-mix(in srgb, var(--ac) 28%, var(--ln))',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                <Sparkles className="h-3.5 w-3.5" />
                {blessing.eyebrow}
              </div>
              <h2 className="font-serif-title text-lg font-semibold leading-snug">
                {blessing.title}
              </h2>
            </div>
            <button
              onClick={() => onDismissBlessing(forceBlessingPreview)}
              aria-label={t.remindersDismiss}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-black/5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-sm leading-relaxed max-w-2xl" style={{ color: 'var(--ink-soft)' }}>
            {blessing.message}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={() => onJump(blessing.bookId, blessing.chapter, blessing.verse)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
            >
              {blessing.refLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setBlessingOffset((o) => o + 1)}
              className="inline-flex min-h-[38px] items-center rounded-lg border px-3 text-xs font-medium"
              style={{ borderColor: 'var(--ln)', backgroundColor: 'var(--sf)', color: 'var(--ink)' }}
            >
              {t.remindersAnother}
            </button>
            <button
              onClick={() => onDismissBlessing(forceBlessingPreview)}
              className="inline-flex min-h-[38px] items-center rounded-lg px-3 text-xs font-medium"
              style={{ color: 'var(--mu)' }}
            >
              {t.remindersDismiss}
            </button>
          </div>
        </section>
      )}

      {/* Gentle backup reminder */}
      {showBackupBanner && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm"
          style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldAlert className="h-4 w-4 shrink-0" style={{ color: 'var(--ac)' }} />
            <span className="text-xs leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
              {t.backupNotice}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onOpenBackup}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
            >
              {t.exportShort}
            </button>
            <button
              onClick={onDismissBackupReminder}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--sf2)]"
              aria-label={t.remindLater}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Hero split: Daily Verse + Start Here visual */}
      <div id="today-daily" className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <section
          className="flex flex-col justify-between rounded-2xl border p-6 sm:p-7 lg:col-span-7"
          style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--mu)' }}>
              {t.dailyVerse} · {trans.shortName}
            </p>
            <blockquote
              className="font-reading mt-4 text-[clamp(1.2rem,2.3vw,1.5rem)] leading-relaxed"
              style={{ color: 'var(--ink)' }}
            >
              {dailyText ? (lang === 'en' ? `“${dailyText}”` : `«${dailyText}»`) : t.loadingDaily}
            </blockquote>
            <p className="mt-4 text-sm font-semibold" style={{ color: 'var(--ac)' }}>
              {dailyLabel}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              onClick={() =>
                onOpenShare(dailyText, dailyLabel, trans.shortName)
              }
              disabled={!dailyText}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 text-xs font-semibold disabled:opacity-50"
              style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
            >
              <ImageIcon className="h-4 w-4" />
              {t.shareImage}
            </button>
            <button
              onClick={() =>
                onJump(dailyRef.bookId, dailyRef.chapter, dailyRef.vStart)
              }
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-4 text-xs font-medium hover:border-[var(--ac)]"
              style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}
            >
              {t.readInContext}
            </button>
            <button
              onClick={() =>
                onAddMemory(
                  dailyRef.bookId,
                  dailyRef.chapter,
                  dailyRef.vStart,
                  dailyRef.vEnd
                )
              }
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium hover:border-[var(--ac)]"
              style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}
            >
              <Brain className="h-4 w-4" />
              {t.memorize}
            </button>
          </div>
        </section>

        {/* Start Here Card with serene atmospheric backdrop */}
        <section
          className="relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-2xl border lg:col-span-5"
          style={{
            borderColor: 'var(--ln)',
            background: 'linear-gradient(160deg, #1E3D40 0%, #152D31 55%, #0F2024 100%)',
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 600 400"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
          >
            <circle cx="480" cy="80" r="160" fill="#E8D2A6" opacity="0.22" />
            <path d="M0 250 Q160 190 320 245 T600 225 L600 400 L0 400 Z" fill="#2A5153" />
            <path d="M0 305 Q190 255 380 305 T600 285 L600 400 L0 400 Z" fill="#1B393C" />
          </svg>
          <div className="relative p-6 text-white space-y-2.5">
            <p className="text-xs font-medium text-white/80">{t.firstTimeReading}</p>
            <h2 className="font-serif-title text-2xl font-semibold leading-snug" style={{ textWrap: 'balance' }}>
              {t.startJohnTitle}
            </h2>
            <p className="text-xs leading-relaxed text-white/85">
              {t.startJohnDesc}
            </p>
            <button
              onClick={() => onJump('JHN', 1)}
              className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-white px-4 text-xs font-semibold text-[#162225] transition-opacity hover:opacity-90"
            >
              {t.openJohn1}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* Spaced-repetition memory review with optional word-order practice */}
      {currentMem && (
        <section
          className="rounded-2xl border p-6 space-y-4"
          style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-title text-lg font-semibold">{t.memoryReview}</h2>
              <p className="text-xs" style={{ color: 'var(--mu)' }}>
                {dueMemory.length} {dueMemory.length === 1 ? t.pendingOne : t.pendingMany} ·{' '}
                {getBookName(currentMem.bookId, lang)} {currentMem.chapter}:{currentMem.vStart}
                {currentMem.vEnd > currentMem.vStart ? `–${currentMem.vEnd}` : ''}
              </p>
            </div>
            <button
              onClick={() => {
                setScrambleMode((s) => !s);
                setScramblePicked([]);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium"
              style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}
            >
              <Shuffle className="h-3.5 w-3.5" />
              {scrambleMode ? t.simpleMode : t.orderWords}
            </button>
          </div>

          {!scrambleMode ? (
            revealMem ? (
              <div className="space-y-4">
                <p className="font-reading text-base">{memText || t.loadingEllipsis}</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onReviewMemory(currentMem.ref, 'ok')}
                    className="min-h-[42px] rounded-lg px-4 text-xs font-semibold"
                    style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
                  >
                    {t.rememberedWell}
                  </button>
                  <button
                    onClick={() => onReviewMemory(currentMem.ref, 'tomorrow')}
                    className="min-h-[42px] rounded-lg border px-4 text-xs font-medium"
                    style={{ borderColor: 'var(--ln)' }}
                  >
                    {t.reviewTomorrow}
                  </button>
                  <button
                    onClick={() => onReviewMemory(currentMem.ref, 'remove')}
                    className="min-h-[42px] rounded-lg border px-3 text-xs font-medium"
                    style={{ borderColor: 'var(--ln)', color: 'var(--mu)' }}
                  >
                    {t.remove}
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setRevealMem(true)}
                className="min-h-[42px] rounded-lg px-4 text-xs font-semibold"
                style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
              >
                {t.showVerse}
              </button>
            )
          ) : (
            <div className="space-y-3">
              <div
                className="min-h-[60px] rounded-xl border p-3 text-sm leading-relaxed"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--ln)' }}
              >
                {scramblePicked.length === 0 ? (
                  <span style={{ color: 'var(--mu)' }}>
                    {t.tapFragmentsHint}
                  </span>
                ) : (
                  scramblePicked.map((idx) => scrambleChunks[idx]?.text).join(' ')
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {shuffledIndices.map((idx) => {
                  const used = scramblePicked.includes(idx);
                  return (
                    <button
                      key={idx}
                      disabled={used}
                      onClick={() => setScramblePicked((p) => [...p, idx])}
                      className="min-h-[38px] rounded-lg border px-3 text-xs font-medium transition-opacity disabled:opacity-30"
                      style={{ borderColor: 'var(--ln)', backgroundColor: 'var(--bg)' }}
                    >
                      {scrambleChunks[idx]?.text}
                    </button>
                  );
                })}
              </div>
              {scrambleCorrect && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--ok)' }}>
                    <Check className="h-4 w-4" /> {t.exactMatch}
                  </span>
                  <button
                    onClick={() => onReviewMemory(currentMem.ref, 'ok')}
                    className="min-h-[38px] rounded-lg px-4 text-xs font-semibold"
                    style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
                  >
                    {t.completeReview}
                  </button>
                </div>
              )}
              {!scrambleCorrect && scramblePicked.length > 0 && (
                <button
                  onClick={() => setScramblePicked((p) => p.slice(0, -1))}
                  className="text-xs underline"
                  style={{ color: 'var(--mu)' }}
                >
                  {t.undoFragment}
                </button>
              )}
            </div>
          )}
        </section>
      )}

      {/* Guided Start Here paths */}
      <section className="space-y-4">
        <div>
          <h2 className="font-serif-title text-xl font-semibold">{t.guidedPathsTitle}</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--mu)' }}>
            {t.guidedPathsSub}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {START_HERE_GUIDES.map((g) => {
            const expanded = activeGuideId === g.id;
            return (
              <div
                key={g.id}
                className="flex flex-col rounded-xl border p-5"
                style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
              >
                <p className="text-xs" style={{ color: 'var(--mu)' }}>
                  {lang === 'en' ? g.durationEn : g.duration}
                </p>
                <h3 className="font-serif-title mt-1.5 text-lg font-semibold leading-snug">
                  {lang === 'en' ? g.titleEn : g.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed flex-1" style={{ color: 'var(--mu)' }}>
                  {lang === 'en' ? g.descriptionEn : g.description}
                </p>
                <button
                  onClick={() => setActiveGuideId(expanded ? null : g.id)}
                  className="mt-4 inline-flex min-h-[40px] items-center justify-between rounded-lg border px-3.5 text-xs font-medium hover:border-[var(--ac)]"
                  style={{ borderColor: 'var(--ln)', color: 'var(--ac)' }}
                >
                  <span>{expanded ? t.hideReadings : t.viewPath}</span>
                  <ChevronRight className={`h-4 w-4 transition-transform ${expanded ? 'rotate-90' : ''}`} />
                </button>
                {expanded && (
                  <div className="mt-3 divide-y border-t pt-2" style={{ borderColor: 'var(--ln)' }}>
                    {g.steps.map((s) => {
                      const done = Boolean(state.readChapters[`${s.bookId}:${s.chapter}`]);
                      return (
                        <button
                          key={`${s.bookId}:${s.chapter}`}
                          onClick={() => onJump(s.bookId, s.chapter)}
                          className="flex w-full items-start justify-between gap-2 py-2.5 text-left text-xs hover:text-[var(--ac)]"
                        >
                          <div>
                            <div className="font-semibold">
                              {getBookName(s.bookId, lang)} {s.chapter}
                            </div>
                            <p className="mt-0.5 leading-relaxed" style={{ color: 'var(--mu)' }}>
                              {lang === 'en' ? s.noteEn : s.note}
                            </p>
                          </div>
                          {done && (
                            <Check className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--ok)' }} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Auto-adjusting Reading Plans */}
      <section id="today-plan" className="space-y-4">
        <div>
          <h2 className="font-serif-title text-xl font-semibold">{t.plansTitle}</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--mu)' }}>
            {t.plansSub}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {READING_PLANS.map((plan) => {
            const chapters: Array<{ bookId: string; chapter: number }> = [];
            for (let b = plan.startIndex; b < plan.endIndex; b++) {
              const meta = BOOKS[b];
              for (let c = 1; c <= meta.chapters; c++) {
                chapters.push({ bookId: meta.id, chapter: c });
              }
            }
            const unread = chapters.filter(
              (ch) => !state.readChapters[`${ch.bookId}:${ch.chapter}`]
            );
            const doneCount = chapters.length - unread.length;
            const pct = Math.round((doneCount / chapters.length) * 100);
            const active = state.plans[plan.id];
            const totalDays = plan.days + (active?.extraDays || 0);
            const basePerDay = Math.ceil(chapters.length / plan.days);

            let quotaInfo = '';
            let suggestExtra = 0;
            let todayNext: Array<{ bookId: string; chapter: number }> = [];

            if (active) {
              const day = Math.max(1, daysBetween(active.startDate, today) + 1);
              const leftDays = Math.max(1, totalDays - day + 1);
              const readToday = chapters.filter(
                (ch) => state.readChapters[`${ch.bookId}:${ch.chapter}`] === today
              ).length;
              const quota = Math.ceil((unread.length + readToday) / leftDays);
              const remainingToday = Math.max(0, quota - readToday);
              todayNext = unread.slice(0, Math.min(3, remainingToday));
              quotaInfo = unread.length
                ? `${t.dayOf} ${day} ${t.ofWord} ${totalDays} · ${quota} ${quota === 1 ? t.chapterSingular : t.chapterPlural} ${t.todayWord}`
                : t.planCompleted;
              if (unread.length && quota > Math.ceil(basePerDay * 1.5)) {
                suggestExtra = Math.ceil(unread.length / basePerDay) - (totalDays - day + 1);
              }
            }

            return (
              <div
                key={plan.id}
                className="rounded-xl border p-5 space-y-3"
                style={{ backgroundColor: 'var(--sf)', borderColor: active ? 'var(--ac)' : 'var(--ln)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif-title text-base font-semibold">
                      {lang === 'en' ? plan.nameEn : plan.name}
                    </h3>
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--mu)' }}>
                      {chapters.length} {t.chapterPlural} · {totalDays} {t.daysWord} · {basePerDay} {t.perDay}
                      {plan.beginnerFriendly ? ` · ${t.idealToStart}` : ''}
                    </p>
                  </div>
                  <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--ac)' }}>
                    {pct}%
                  </span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--sf2)' }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: 'var(--ac)' }}
                  />
                </div>

                <p className="text-xs" style={{ color: 'var(--mu)' }}>
                  {doneCount} {t.readCount}{quotaInfo ? ` · ${quotaInfo}` : ''}
                </p>

                {todayNext.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {todayNext.map((ch) => (
                      <button
                        key={`${ch.bookId}:${ch.chapter}`}
                        onClick={() => onJump(ch.bookId, ch.chapter)}
                        className="rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:border-[var(--ac)]"
                        style={{ borderColor: 'var(--ln)', color: 'var(--ac)' }}
                      >
                        {getBookName(ch.bookId, lang)} {ch.chapter}
                      </button>
                    ))}
                  </div>
                )}

                {active && unread.length > 0 && todayNext.length === 0 && (
                  <p className="text-xs font-medium" style={{ color: 'var(--ok)' }}>
                    {t.doneForToday}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    onClick={() => (active ? onLeavePlan(plan.id) : onStartPlan(plan.id))}
                    className="min-h-[38px] rounded-lg px-3.5 text-xs font-semibold border"
                    style={
                      active
                        ? { borderColor: 'var(--ln)', color: 'var(--mu)' }
                        : { backgroundColor: 'var(--ac)', borderColor: 'var(--ac)', color: 'var(--on)' }
                    }
                  >
                    {active ? t.leavePlan : t.startPlan}
                  </button>
                  {suggestExtra > 0 && (
                    <button
                      onClick={() => onExtendPlan(plan.id, suggestExtra)}
                      className="min-h-[38px] rounded-lg border px-3 text-xs font-medium"
                      style={{ borderColor: 'var(--ln)', color: 'var(--ac)' }}
                    >
                      {t.addMoreDays(suggestExtra)}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

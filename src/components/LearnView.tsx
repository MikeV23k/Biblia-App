import { useMemo, useState } from 'react';
import { BookMarked, Check, RotateCcw } from 'lucide-react';
import { BOOKS, getBookName } from '../data/books';
import { getGlossary } from '../data/glossary';
import { tStrings } from '../data/i18n';
import { getTriviaBank, TRIVIA_CATEGORIES } from '../data/trivia';
import { getTranslationMeta } from '../data/translations';
import { fetchChapter } from '../services/bibleApi';
import type { AppState } from '../types/bible';

interface QuizQuestion {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  ref?: { bookId: string; chapter: number; verse?: number };
}

function shuffle<T>(items: T[]): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleOptions(q: QuizQuestion): QuizQuestion {
  const correct = q.options[q.answer];
  const opts = shuffle(q.options);
  return { ...q, options: opts, answer: opts.indexOf(correct) };
}

interface LearnViewProps {
  state: AppState;
  onJump: (bookId: string, chapter: number, verse?: number) => void;
}

export function LearnView({ state, onJump }: LearnViewProps) {
  const [subTab, setSubTab] = useState<'quiz' | 'glosario'>('quiz');
  const [category, setCategory] = useState<(typeof TRIVIA_CATEGORIES)[number]>('Todas');
  const [selectedBookId, setSelectedBookId] = useState(state.bookId);
  const [glossaryFilter, setGlossaryFilter] = useState('');
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  const [session, setSession] = useState<{
    title: string;
    questions: QuizQuestion[];
    index: number;
    score: number;
    picked: number | null;
  } | null>(null);

  const trans = getTranslationMeta(state.ver);
  const lang = trans.language;
  const t = tStrings(lang);
  const glossary = useMemo(() => getGlossary(lang), [lang]);
  const triviaBank = useMemo(() => getTriviaBank(lang), [lang]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryFilter.toLowerCase().trim();
    if (!q) return glossary;
    return glossary.filter(
      (g) => g.term.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q)
    );
  }, [glossaryFilter, glossary]);

  const startTrivia = () => {
    const pool =
      category === 'Todas'
        ? triviaBank
        : triviaBank.filter((q) => q.category === category);
    const chosen = shuffle(pool).slice(0, 12).map((q) =>
      shuffleOptions({
        prompt: q.prompt,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
        ref: q.ref,
      })
    );
    setSession({
      title: category === 'Todas' ? t.triviaTitle : `${t.triviaTitle} · ${t.triviaCategories[category]}`,
      questions: chosen,
      index: 0,
      score: 0,
      picked: null,
    });
  };

  const startBookQuiz = async () => {
    setLoadingQuiz(true);
    try {
      const book = BOOKS.find((b) => b.id === selectedBookId) || BOOKS[42];
      const maxCh = Math.min(book.chapters, 5);
      const chapterNums = shuffle(
        Array.from({ length: book.chapters }, (_, i) => i + 1)
      ).slice(0, maxCh);

      const verses: Array<{ ch: number; v: number; text: string }> = [];
      const wordPool = new Set<string>();
      const wordRe = /(?<!\p{L})\p{Ll}{6,}(?!\p{L})/gu;

      for (const chNum of chapterNums) {
        try {
          const { chapter } = await fetchChapter(state.ver, book.id, chNum);
          for (const [vStr, text] of Object.entries(chapter.verses)) {
            if (text.length > 55 && text.length < 210) {
              verses.push({ ch: chNum, v: Number(vStr), text });
            }
            (text.match(wordRe) || []).forEach((w) => wordPool.add(w));
          }
        } catch {
          // Skip unavailable chapter
        }
      }

      const poolArr = [...wordPool];
      const questions: QuizQuestion[] = [];
      for (const item of shuffle(verses)) {
        if (questions.length >= 8) break;
        const candidates = (item.text.match(wordRe) || []).filter(
          (w) => item.text.split(w).length === 2
        );
        if (!candidates.length) continue;
        const target = shuffle(candidates)[0];
        const distractors = shuffle(
          poolArr.filter((w) => w !== target && Math.abs(w.length - target.length) <= 2)
        ).slice(0, 3);
        if (distractors.length < 3) continue;
        questions.push(
          shuffleOptions({
            prompt: `${t.completeVersePrompt} ${lang === 'en' ? '“' : '«'}${item.text.replace(target, '_____')}${lang === 'en' ? '”' : '»'}`,
            options: [target, ...distractors],
            answer: 0,
            explanation: `${getBookName(book.id, lang)} ${item.ch}:${item.v} — ${item.text}`,
            ref: { bookId: book.id, chapter: item.ch, verse: item.v },
          })
        );
      }

      if (questions.length > 0) {
        setSession({
          title: `${t.bookQuizPrefix} ${getBookName(book.id, lang)}`,
          questions,
          index: 0,
          score: 0,
          picked: null,
        });
      }
    } finally {
      setLoadingQuiz(false);
    }
  };

  if (session) {
    const q = session.questions[session.index];
    if (!q) {
      const pct = Math.round((session.score / session.questions.length) * 100);
      return (
        <div className="mx-auto max-w-2xl px-4 pb-28 pt-10 text-center space-y-5">
          <p className="text-xs font-medium" style={{ color: 'var(--mu)' }}>
            {session.title}
          </p>
          <h1 className="font-serif-title text-4xl font-semibold tabular-nums">
            {session.score} {t.ofWord} {session.questions.length}
          </h1>
          <p className="text-sm max-w-md mx-auto leading-relaxed" style={{ color: 'var(--mu)' }}>
            {pct >= 80
              ? t.scoreHigh
              : pct >= 50
              ? t.scoreMid
              : t.scoreLow}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => setSession(null)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 text-sm font-semibold"
              style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
            >
              <RotateCcw className="h-4 w-4" />
              {t.backToLearn}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-2xl px-4 pb-28 pt-8 space-y-6">
        <div className="flex items-center justify-between text-xs" style={{ color: 'var(--mu)' }}>
          <span>
            {session.title} · {session.index + 1} {t.ofWord} {session.questions.length}
          </span>
          <button onClick={() => setSession(null)} className="underline">
            {t.exit}
          </button>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--sf2)' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${((session.index + 1) / session.questions.length) * 100}%`,
              backgroundColor: 'var(--ac)',
            }}
          />
        </div>

        <h2 className="font-serif-title text-xl font-semibold leading-snug sm:text-2xl">
          {q.prompt}
        </h2>

        <div className="space-y-2.5">
          {q.options.map((opt, idx) => {
            const revealed = session.picked != null;
            const isCorrect = idx === q.answer;
            const isPicked = idx === session.picked;

            let bg = 'var(--sf)';
            let border = 'var(--ln)';
            let color = 'var(--ink)';
            if (revealed && isCorrect) {
              bg = 'var(--ok-soft)';
              border = 'var(--ok)';
              color = 'var(--ok)';
            } else if (revealed && isPicked && !isCorrect) {
              bg = 'var(--err-soft)';
              border = 'var(--err)';
              color = 'var(--err)';
            }

            return (
              <button
                key={idx}
                disabled={revealed}
                onClick={() =>
                  setSession((s) =>
                    s
                      ? {
                          ...s,
                          picked: idx,
                          score: s.score + (idx === q.answer ? 1 : 0),
                        }
                      : s
                  )
                }
                className="flex min-h-[52px] w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors"
                style={{ backgroundColor: bg, borderColor: border, color }}
              >
                <span>{opt}</span>
                {revealed && isCorrect && <Check className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        {session.picked != null && (
          <div
            className="rounded-xl border p-4 space-y-3"
            style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
          >
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
              <strong>
                {session.picked === q.answer
                  ? t.correct
                  : `${t.correctAnswerWas}${lang === 'en' ? '“' : '«'}${q.options[q.answer]}${lang === 'en' ? '”' : '»'}. `}
              </strong>
              {q.explanation}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {q.ref && (
                <button
                  onClick={() => onJump(q.ref!.bookId, q.ref!.chapter, q.ref!.verse)}
                  className="min-h-[40px] rounded-lg border px-3.5 text-xs font-medium"
                  style={{ borderColor: 'var(--ln)', color: 'var(--ac)' }}
                >
                  {t.readInContext}
                </button>
              )}
              <button
                onClick={() =>
                  setSession((s) =>
                    s ? { ...s, index: s.index + 1, picked: null } : s
                  )
                }
                className="min-h-[40px] rounded-lg px-5 text-xs font-semibold"
                style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
              >
                {session.index + 1 < session.questions.length ? t.next : t.seeResult}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-6 sm:px-6 lg:pb-16 lg:pt-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-title text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-tight leading-tight">
            {t.learnTitle}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--mu)' }}>
            {t.learnSub}
          </p>
        </div>

        <div className="inline-flex rounded-lg p-1" style={{ backgroundColor: 'var(--sf2)' }}>
          <button
            onClick={() => setSubTab('quiz')}
            className="rounded-md px-3.5 py-1.5 text-xs font-medium"
            style={
              subTab === 'quiz'
                ? { backgroundColor: 'var(--sf)', color: 'var(--ink)' }
                : { color: 'var(--mu)' }
            }
          >
            {t.tabQuiz}
          </button>
          <button
            onClick={() => setSubTab('glosario')}
            className="rounded-md px-3.5 py-1.5 text-xs font-medium"
            style={
              subTab === 'glosario'
                ? { backgroundColor: 'var(--sf)', color: 'var(--ink)' }
                : { color: 'var(--mu)' }
            }
          >
            {t.tabGlossary}
          </button>
        </div>
      </div>

      {subTab === 'quiz' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div
            className="flex flex-col justify-between rounded-2xl border p-6 space-y-5"
            style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
          >
            <div className="space-y-3">
              <p className="text-xs font-medium" style={{ color: 'var(--mu)' }}>
                {triviaBank.length} {t.questionsAvailable}
              </p>
              <h2 className="font-serif-title text-xl font-semibold">{t.triviaTitle}</h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--mu)' }}>
                {t.triviaDesc}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {TRIVIA_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className="min-h-[34px] rounded-lg border px-2.5 text-xs font-medium"
                    style={
                      category === c
                        ? { borderColor: 'var(--ac)', backgroundColor: 'var(--ac-soft)', color: 'var(--ac)' }
                        : { borderColor: 'var(--ln)', color: 'var(--mu)' }
                    }
                  >
                    {t.triviaCategories[c]}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={startTrivia}
              className="min-h-[46px] w-full rounded-xl text-sm font-semibold"
              style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
            >
              {t.startTrivia}
            </button>
          </div>

          <div
            className="flex flex-col justify-between rounded-2xl border p-6 space-y-5"
            style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
          >
            <div className="space-y-3">
              <p className="text-xs font-medium" style={{ color: 'var(--mu)' }}>
                {trans.shortName}
              </p>
              <h2 className="font-serif-title text-xl font-semibold">{t.completeVersesTitle}</h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--mu)' }}>
                {t.completeVersesDesc}
              </p>
              <select
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                aria-label={t.chooseBookAria}
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--ln)',
                  color: 'var(--ink)',
                }}
              >
                {BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {getBookName(b.id, lang)}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={startBookQuiz}
              disabled={loadingQuiz}
              className="min-h-[46px] w-full rounded-xl border text-sm font-semibold disabled:opacity-50"
              style={{ borderColor: 'var(--ac)', color: 'var(--ac)' }}
            >
              {loadingQuiz ? t.preparingQuestions : t.startBookQuiz}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <input
            type="search"
            value={glossaryFilter}
            onChange={(e) => setGlossaryFilter(e.target.value)}
            placeholder={t.glossaryPh}
            className="min-h-[46px] w-full rounded-xl border px-4 text-sm"
            style={{
              backgroundColor: 'var(--sf)',
              borderColor: 'var(--ln)',
              color: 'var(--ink)',
            }}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredGlossary.map((g) => (
              <div
                key={g.term}
                className="rounded-xl border p-4 space-y-1.5"
                style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
              >
                <div className="flex items-center gap-2 font-serif-title text-base font-semibold" style={{ color: 'var(--ac)' }}>
                  <BookMarked className="h-4 w-4 shrink-0" />
                  {g.term}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                  {g.meaning}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

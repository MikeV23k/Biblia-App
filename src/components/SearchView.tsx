import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, Download, Search } from 'lucide-react';
import { getBookName } from '../data/books';
import { tStrings } from '../data/i18n';
import { findTopicsByQuery, TIMELINE_PERIODS, TOPICS } from '../data/studyData';
import type { TopicItem } from '../data/studyData';
import { getTranslationMeta } from '../data/translations';
import {
  fetchVerseRangeText,
  parseReferenceQuery,
  searchInTranslation,
} from '../services/bibleApi';
import { AtlasView } from './AtlasView';
import type { AppState, OfflinePackInfo, SearchHit } from '../types/bible';

export type ExploreSubTab = 'buscar' | 'temas' | 'linea' | 'atlas';

interface SearchViewProps {
  state: AppState;
  offlinePacks: OfflinePackInfo[];
  initialTab?: ExploreSubTab;
  onJump: (bookId: string, chapter: number, verse?: number) => void;
  onOpenDownloads: () => void;
}

export function SearchView({
  state,
  offlinePacks,
  initialTab,
  onJump,
  onOpenDownloads,
}: SearchViewProps) {
  const [tab, setTab] = useState<ExploreSubTab>(initialTab || 'buscar');
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'OT' | 'NT'>('all');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [indexedChapters, setIndexedChapters] = useState(0);
  const [searching, setSearching] = useState(false);

  const [selectedTopic, setSelectedTopic] = useState<TopicItem | null>(null);
  const [topicTexts, setTopicTexts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  const trans = getTranslationMeta(state.ver);
  const lang = trans.language;
  const t = tStrings(lang);
  const hasFullPack = offlinePacks.some((p) => p.translationId === state.ver);
  const directRef = useMemo(() => parseReferenceQuery(query), [query]);
  const emotionMatches = useMemo(() => findTopicsByQuery(query), [query]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setHits([]);
      setTotalMatches(0);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchInTranslation(state.ver, trimmed, scope);
        setHits(res.hits);
        setTotalMatches(res.totalMatches);
        setIndexedChapters(res.indexedChapters);
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, scope, state.ver]);

  useEffect(() => {
    if (!selectedTopic) return;
    let active = true;
    const loadTopic = async () => {
      const entries = await Promise.all(
        selectedTopic.refs.map(async (r) => {
          const key = `${r.bookId}:${r.chapter}:${r.vStart}-${r.vEnd}`;
          try {
            const text = await fetchVerseRangeText(
              state.ver,
              r.bookId,
              r.chapter,
              r.vStart,
              r.vEnd
            );
            return [key, text] as const;
          } catch {
            return [key, t.tapToOpenPassage] as const;
          }
        })
      );
      if (active) {
        setTopicTexts(Object.fromEntries(entries));
      }
    };
    void loadTopic();
    return () => {
      active = false;
    };
  }, [selectedTopic, state.ver, t.tapToOpenPassage]);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-6 sm:px-6 lg:pb-16 lg:pt-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-title text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-tight leading-tight">
            {t.exploreTitle}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--mu)' }}>
            {t.exploreSub}
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-lg p-1" style={{ backgroundColor: 'var(--sf2)' }}>
          {(
            [
              ['buscar', t.tabSearch],
              ['temas', t.tabTopics],
              ['linea', t.tabTimeline],
              ['atlas', t.tabAtlas],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => {
                setTab(id);
                setSelectedTopic(null);
              }}
              className="whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors"
              style={
                tab === id
                  ? { backgroundColor: 'var(--sf)', color: 'var(--ink)' }
                  : { color: 'var(--mu)' }
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'buscar' && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--mu)' }}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPh}
                className="min-h-[48px] w-full rounded-xl border pl-10 pr-4 text-sm"
                style={{
                  backgroundColor: 'var(--sf)',
                  borderColor: 'var(--ln)',
                  color: 'var(--ink)',
                }}
              />
            </div>

            <select
              value={scope}
              onChange={(e) => setScope(e.target.value as 'all' | 'OT' | 'NT')}
              aria-label={t.tabSearch}
              className="min-h-[48px] rounded-xl border px-3 text-sm"
              style={{
                backgroundColor: 'var(--sf)',
                borderColor: 'var(--ln)',
                color: 'var(--ink)',
              }}
            >
              <option value="all">{t.scopeAll}</option>
              <option value="OT">{t.oldTestament}</option>
              <option value="NT">{t.newTestament}</option>
            </select>
          </div>

          {!hasFullPack && (
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs"
              style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
            >
              <span style={{ color: 'var(--mu)' }}>
                {indexedChapters > 0
                  ? t.offlineSearchPartial(indexedChapters, trans.shortName)
                  : t.offlineSearchNone(trans.shortName)}
              </span>
              <button
                onClick={onOpenDownloads}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 font-semibold whitespace-nowrap"
                style={{ borderColor: 'var(--ln)', color: 'var(--ac)' }}
              >
                <Download className="h-3.5 w-3.5" />
                {t.downloadsBtn}
              </button>
            </div>
          )}

          {/* Direct citation jump */}
          {directRef && (
            <button
              onClick={() =>
                onJump(directRef.bookId, directRef.chapter, directRef.verse)
              }
              className="flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors hover:border-[var(--ac)]"
              style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ac)' }}
            >
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--mu)' }}>
                  {t.jumpToRef}
                </p>
                <p className="font-serif-title mt-0.5 text-lg font-semibold" style={{ color: 'var(--ac)' }}>
                  {getBookName(directRef.bookId, lang)} {directRef.chapter}
                  {directRef.verse ? `:${directRef.verse}` : ''}
                </p>
              </div>
              <ArrowRight className="h-5 w-5" style={{ color: 'var(--ac)' }} />
            </button>
          )}

          {/* Emotional / need topic suggestions */}
          {emotionMatches.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold" style={{ color: 'var(--mu)' }}>
                {t.relatedTopics}
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {emotionMatches.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedTopic(item);
                      setTab('temas');
                    }}
                    className="flex items-center justify-between rounded-xl border p-4 text-left transition-colors hover:border-[var(--ac)]"
                    style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
                  >
                    <div>
                      <div className="font-serif-title font-semibold">
                        {lang === 'en' ? item.titleEn : item.title}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--mu)' }}>
                        {lang === 'en' ? item.subtitleEn : item.subtitle}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0" style={{ color: 'var(--ac)' }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick prompts when empty */}
          {!query.trim() && (
            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-medium" style={{ color: 'var(--mu)' }}>
                {t.quickSuggestions}
              </p>
              <div className="flex flex-wrap gap-2">
                {t.quickPrompts.map((s) => (
                  <button
                    key={s}
                    onClick={() => setQuery(s)}
                    className="min-h-[38px] rounded-lg border px-3 text-xs font-medium hover:border-[var(--ac)]"
                    style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Full-text search results */}
          {query.trim() && (
            <div className="space-y-1">
              {searching && (
                <p className="py-4 text-sm" style={{ color: 'var(--mu)' }}>
                  {t.searching}
                </p>
              )}
              {!searching && hits.length > 0 && (
                <>
                  <p className="pb-2 text-xs" style={{ color: 'var(--mu)' }}>
                    {totalMatches} {totalMatches === 1 ? t.resultOne : t.resultMany} · {trans.shortName}
                    {totalMatches > 150 ? t.showingTop150 : ''}
                  </p>
                  <div className="divide-y rounded-xl border" style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}>
                    {hits.map((h) => (
                      <button
                        key={`${h.bookId}:${h.chapter}:${h.verse}`}
                        onClick={() => onJump(h.bookId, h.chapter, h.verse)}
                        className="block w-full px-4 py-3.5 text-left transition-colors hover:bg-[var(--sf2)]"
                      >
                        <div className="text-xs font-semibold mb-1" style={{ color: 'var(--ac)' }}>
                          {getBookName(h.bookId, lang)} {h.chapter}:{h.verse}
                        </div>
                        <p className="font-reading text-sm leading-relaxed">
                          {h.text}
                        </p>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {!searching && query.trim().length > 1 && !directRef && hits.length === 0 && emotionMatches.length === 0 && (
                <p className="py-8 text-center text-sm" style={{ color: 'var(--mu)' }}>
                  {t.noMatches(trans.shortName)}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'temas' && (
        <div className="space-y-5">
          {selectedTopic ? (
            <>
              <button
                onClick={() => setSelectedTopic(null)}
                className="inline-flex items-center gap-1 text-sm font-medium"
                style={{ color: 'var(--ac)' }}
              >
                <ChevronLeft className="h-4 w-4" />
                {t.allTopics}
              </button>
              <div>
                <h2 className="font-serif-title text-2xl font-semibold">
                  {lang === 'en' ? selectedTopic.titleEn : selectedTopic.title}
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--mu)' }}>
                  {lang === 'en' ? selectedTopic.subtitleEn : selectedTopic.subtitle} · {trans.shortName}
                </p>
              </div>
              <div className="divide-y rounded-xl border" style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}>
                {selectedTopic.refs.map((r) => {
                  const key = `${r.bookId}:${r.chapter}:${r.vStart}-${r.vEnd}`;
                  const label = `${getBookName(r.bookId, lang)} ${r.chapter}:${r.vStart}${
                    r.vEnd > r.vStart ? `–${r.vEnd}` : ''
                  }`;
                  return (
                    <button
                      key={key}
                      onClick={() => onJump(r.bookId, r.chapter, r.vStart)}
                      className="block w-full px-5 py-4 text-left transition-colors hover:bg-[var(--sf2)]"
                    >
                      <div className="text-xs font-semibold mb-1.5" style={{ color: 'var(--ac)' }}>
                        {label}
                      </div>
                      <p className="font-reading text-base leading-relaxed">
                        {topicTexts[key] || t.loadingPassage}
                      </p>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TOPICS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedTopic(item)}
                  className="flex flex-col items-start rounded-xl border p-4 text-left transition-colors hover:border-[var(--ac)]"
                  style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
                >
                  <span className="font-serif-title text-base font-semibold">
                    {lang === 'en' ? item.titleEn : item.title}
                  </span>
                  <span className="mt-1 text-xs" style={{ color: 'var(--mu)' }}>
                    {lang === 'en' ? item.subtitleEn : item.subtitle}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'linea' && (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--mu)' }}>
            {t.timelineIntro}
          </p>
          <div className="divide-y rounded-xl border" style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}>
            {TIMELINE_PERIODS.map((p, idx) => (
              <div key={p.label} className="grid grid-cols-1 gap-1 px-5 py-4 sm:grid-cols-12 sm:items-center sm:gap-4">
                <div className="text-xs font-semibold tabular-nums sm:col-span-3" style={{ color: 'var(--ac)' }}>
                  0{idx + 1}. {lang === 'en' ? p.spanEn : p.span}
                </div>
                <div className="font-serif-title text-base font-semibold sm:col-span-5">
                  {lang === 'en' ? p.labelEn : p.label}
                </div>
                <div className="text-xs sm:col-span-4 sm:text-right" style={{ color: 'var(--mu)' }}>
                  {lang === 'en' ? p.booksEn : p.books}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === 'atlas' && <AtlasView language={lang} onJump={onJump} />}
    </div>
  );
}

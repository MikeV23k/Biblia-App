import { useMemo, useState } from 'react';
import { ChevronLeft, Search, X } from 'lucide-react';
import { BOOKS, getBookMeta } from '../data/books';
import { getBookContext } from '../data/booksEn';
import { tStrings } from '../data/i18n';
import { normalizeText } from '../services/bibleApi';
import type { BookMeta } from '../types/bible';

interface BookPickerProps {
  open: boolean;
  currentBookId: string;
  currentChapter: number;
  language: 'es' | 'en';
  onSelect: (bookId: string, chapter: number) => void;
  onClose: () => void;
}

export function BookPicker({ open, currentBookId, currentChapter, language, onSelect, onClose }: BookPickerProps) {
  const [selectedBook, setSelectedBook] = useState<BookMeta | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [query, setQuery] = useState('');
  const t = tStrings(language);

  const filteredBooks = useMemo(() => {
    const q = normalizeText(query).trim();
    return BOOKS.filter((b) => {
      if (filter !== 'ALL' && b.testament !== filter) return false;
      if (!q) return true;
      const ctx = getBookContext(b, language);
      return (
        normalizeText(b.nameEs).includes(q) ||
        normalizeText(b.nameEn).includes(q) ||
        normalizeText(b.genre).includes(q) ||
        normalizeText(ctx.genre).includes(q)
      );
    });
  }, [filter, query, language]);

  if (!open) return null;
  const activeBook = selectedBook || getBookMeta(currentBookId);
  const activeBookCtx = getBookContext(activeBook, language);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={t.chooseBookAria}>
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative flex max-h-[88vh] w-full max-w-2xl flex-col rounded-t-2xl border sm:rounded-2xl shadow-xl overflow-hidden" style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)', color: 'var(--ink)' }}>
        <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5" style={{ borderColor: 'var(--ln)' }}>
          <div className="flex items-center gap-2 min-w-0">
            {selectedBook && (
              <button onClick={() => setSelectedBook(null)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-[var(--sf2)] transition-colors" aria-label={t.backToBooks}>
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <h2 className="font-serif-title text-lg font-semibold truncate">
              {selectedBook ? (language === 'en' ? selectedBook.nameEn : selectedBook.nameEs) : t.pickerTitle}
            </h2>
          </div>
          <button onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-[var(--sf2)] transition-colors" aria-label={t.closePicker}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {!selectedBook ? (
          <>
            <div className="space-y-3 border-b px-5 py-3" style={{ borderColor: 'var(--ln)' }}>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--mu)' }} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.pickerFilterPh}
                  className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--ln)', color: 'var(--ink)' }}
                />
              </div>
              <div className="inline-flex rounded-lg p-1" style={{ backgroundColor: 'var(--sf2)' }}>
                {([
                  ['ALL', t.allCount],
                  ['OT', `${t.otShort} (39)`],
                  ['NT', `${t.ntShort} (27)`],
                ] as const).map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setFilter(val)}
                    className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
                    style={filter === val ? { backgroundColor: 'var(--sf)', color: 'var(--ink)' } : { color: 'var(--mu)' }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-y-auto px-5 py-4">
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {filteredBooks.map((book) => {
                  const isActive = book.id === currentBookId;
                  return (
                    <button
                      key={book.id}
                      onClick={() => setSelectedBook(book)}
                      className="flex min-h-[46px] flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors hover:border-[var(--ac)]"
                      style={{ backgroundColor: isActive ? 'var(--ac-soft)' : 'transparent', borderColor: isActive ? 'var(--ac)' : 'var(--ln)', color: isActive ? 'var(--ac)' : 'var(--ink)' }}
                    >
                      <span className="text-sm font-medium leading-tight truncate w-full">{language === 'en' ? book.nameEn : book.nameEs}</span>
                      <span className="text-xs tabular-nums" style={{ color: 'var(--mu)' }}>{book.chapters} {book.chapters === 1 ? t.chapterSingular : t.chapterPlural}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="overflow-y-auto px-5 py-4">
            <p className="mb-4 text-sm leading-relaxed" style={{ color: 'var(--mu)' }}>{activeBookCtx.whyItMatters}</p>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
              {Array.from({ length: activeBook.chapters }, (_, i) => i + 1).map((ch) => {
                const isActive = activeBook.id === currentBookId && ch === currentChapter;
                return (
                  <button
                    key={ch}
                    onClick={() => { onSelect(activeBook.id, ch); setSelectedBook(null); onClose(); }}
                    className="flex min-h-[46px] items-center justify-center rounded-lg border text-sm font-medium tabular-nums transition-colors hover:border-[var(--ac)]"
                    style={isActive ? { backgroundColor: 'var(--ac)', borderColor: 'var(--ac)', color: 'var(--on)' } : { backgroundColor: 'var(--bg)', borderColor: 'var(--ln)', color: 'var(--ink)' }}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

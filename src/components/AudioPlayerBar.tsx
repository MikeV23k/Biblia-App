import { useEffect, useRef, useState } from 'react';
import { Headphones, Pause, Play, Square, Volume2, X } from 'lucide-react';
import { tStrings } from '../data/i18n';
import type { ParsedChapter } from '../types/bible';

interface AudioPlayerBarProps {
  open: boolean;
  chapter: ParsedChapter | null;
  bookName: string;
  language: 'es' | 'en';
  mp3Url: string | null;
  onActiveVerseChange: (verseNum: number | null) => void;
  onClose: () => void;
}

const SPEEDS = [0.85, 1, 1.15, 1.35];

export function AudioPlayerBar({ open, chapter, bookName, language, mp3Url, onActiveVerseChange, onClose }: AudioPlayerBarProps) {
  const t = tStrings(language);
  const [mode, setMode] = useState<'mp3' | 'tts'>(mp3Url ? 'mp3' : 'tts');
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [currentVerseIdx, setCurrentVerseIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechActiveRef = useRef(false);

  const verseEntries = chapter ? Object.entries(chapter.verses).map(([n, t]) => ({ num: Number(n), text: t })).sort((a, b) => a.num - b.num) : [];

  useEffect(() => { setMode(mp3Url && !audioError ? 'mp3' : 'tts'); }, [mp3Url, audioError]);

  useEffect(() => {
    setPlaying(false);
    setCurrentVerseIdx(0);
    setProgress(0);
    setAudioError(false);
    speechActiveRef.current = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
    onActiveVerseChange(null);
  }, [chapter?.translationId, chapter?.bookId, chapter?.chapter, onActiveVerseChange]);

  useEffect(() => {
    return () => {
      speechActiveRef.current = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      onActiveVerseChange(null);
    };
  }, [onActiveVerseChange]);

  useEffect(() => { if (audioRef.current) audioRef.current.playbackRate = rate; }, [rate]);

  if (!open || !chapter) return null;

  const stopAll = () => {
    speechActiveRef.current = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    if (audioRef.current) audioRef.current.pause();
    setPlaying(false);
    onActiveVerseChange(null);
  };

  const speakFrom = (index: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (index >= verseEntries.length) { stopAll(); setCurrentVerseIdx(0); return; }
    const v = verseEntries[index];
    setCurrentVerseIdx(index);
    onActiveVerseChange(v.num);
    const utter = new SpeechSynthesisUtterance(v.text);
    utter.lang = language === 'en' ? 'en-US' : 'es-ES';
    utter.rate = rate;
    const preferred = window.speechSynthesis.getVoices().find((vo) => vo.lang.toLowerCase().startsWith(language === 'en' ? 'en' : 'es'));
    if (preferred) utter.voice = preferred;
    utter.onend = () => { if (speechActiveRef.current) speakFrom(index + 1); };
    utter.onerror = () => stopAll();
    window.speechSynthesis.speak(utter);
  };

  const togglePlay = () => {
    if (mode === 'mp3' && mp3Url && !audioError && audioRef.current) {
      if (playing) { audioRef.current.pause(); setPlaying(false); }
      else { audioRef.current.play().then(() => setPlaying(true)).catch(() => { setAudioError(true); setMode('tts'); }); }
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (playing) stopAll();
    else { window.speechSynthesis.cancel(); speechActiveRef.current = true; setPlaying(true); speakFrom(currentVerseIdx); }
  };

  const formatSec = (s: number) => {
    if (!Number.isFinite(s) || s <= 0) return '0:00';
    return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  };

  return (
    <div className="fixed bottom-[64px] left-0 right-0 z-30 border-t px-4 py-2.5 lg:bottom-0 lg:left-[236px]" style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)', color: 'var(--ink)' }}>
      {mp3Url && !audioError && (
        <audio ref={audioRef} src={mp3Url} preload="none" onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)} onEnded={() => setPlaying(false)} onError={() => { setAudioError(true); setMode('tts'); setPlaying(false); }} />
      )}
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <button onClick={togglePlay} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }} aria-label={playing ? t.pauseAria : t.playAria}>
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium truncate">
              {mode === 'mp3' ? <Headphones className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ac)' }} /> : <Volume2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ac)' }} />}
              <span className="truncate">{bookName} {chapter.chapter}</span>
              <span className="hidden sm:inline" style={{ color: 'var(--mu)' }}>· {mode === 'mp3' ? t.recordedAudio : t.deviceVoice}</span>
            </span>
            {mode === 'mp3' && duration > 0 ? (
              <span className="tabular-nums shrink-0" style={{ color: 'var(--mu)' }}>{formatSec(progress)} / {formatSec(duration)}</span>
            ) : (
              <span className="tabular-nums shrink-0" style={{ color: 'var(--mu)' }}>v.{verseEntries[currentVerseIdx]?.num ?? 1} / {verseEntries.length}</span>
            )}
          </div>
          {mode === 'mp3' && duration > 0 ? (
            <input type="range" min={0} max={duration} value={progress} onChange={(e) => { const v = Number(e.target.value); if (audioRef.current) audioRef.current.currentTime = v; setProgress(v); }} aria-label={t.audioProgressAria} className="mt-1.5 h-1.5 w-full cursor-pointer accent-[var(--ac)]" />
          ) : (
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--sf2)' }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${verseEntries.length ? ((currentVerseIdx + 1) / verseEntries.length) * 100 : 0}%`, backgroundColor: 'var(--ac)' }} />
            </div>
          )}
        </div>
        <button onClick={() => setRate(SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length])} className="h-10 shrink-0 rounded-lg border px-2.5 text-xs font-semibold tabular-nums" style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}>{rate}x</button>
        <button onClick={() => { stopAll(); setCurrentVerseIdx(0); setProgress(0); }} className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg hover:bg-[var(--sf2)] sm:inline-flex" aria-label={t.stopAria}><Square className="h-4 w-4" /></button>
        <button onClick={() => { stopAll(); onClose(); }} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg hover:bg-[var(--sf2)]" aria-label={t.closePlayerAria}><X className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

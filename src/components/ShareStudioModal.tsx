import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { tStrings } from '../data/i18n';
import type { ShareTemplate } from '../types/bible';

const TEMPLATES: ShareTemplate[] = [
  { id: 'editorial', label: 'Papel', gradStart: '#F6F3EC', gradMid: '#EFECE4', gradEnd: '#E7E2D7', fg: '#1A2427', muted: '#5A696D', accent: '#1A535C' },
  { id: 'olive', label: 'Olivos', gradStart: '#233A36', gradMid: '#2D4A42', gradEnd: '#192927', fg: '#F7F5EF', muted: 'rgba(247,245,239,0.75)', accent: '#E0C792' },
  { id: 'waters', label: 'Aguas', gradStart: '#183642', gradMid: '#1E4C5C', gradEnd: '#0F232B', fg: '#F2F7F8', muted: 'rgba(242,247,248,0.75)', accent: '#9CD4DA' },
  { id: 'linen', label: 'Lino', gradStart: '#EFE6D5', gradMid: '#E6DAC4', gradEnd: '#DACAB0', fg: '#312518', muted: '#6D5B45', accent: '#75461E' },
  { id: 'night', label: 'Noche', gradStart: '#0D1729', gradMid: '#14233E', gradEnd: '#08101E', fg: '#E6EEF8', muted: 'rgba(230,238,248,0.72)', accent: '#86B6FF' },
];

interface ShareStudioModalProps {
  open: boolean;
  verseText: string;
  reference: string;
  translationShort: string;
  language: 'es' | 'en';
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function ShareStudioModal({
  open,
  verseText,
  reference,
  translationShort,
  language,
  onClose,
  onToast,
}: ShareStudioModalProps) {
  const [templateId, setTemplateId] = useState<ShareTemplate['id']>('olive');
  const [format, setFormat] = useState<'post' | 'story' | 'wallpaper'>('post');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tpl = TEMPLATES.find((item) => item.id === templateId) || TEMPLATES[0];
  const t = tStrings(language);

  const drawCard = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = 1080;
    const H = format === 'post' ? 1350 : 1920;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      await document.fonts.load('400 54px Literata');
      await document.fonts.load('600 34px "Plus Jakarta Sans"');
    } catch {
      // System font fallback
    }

    const bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
    bg.addColorStop(0, tpl.gradStart);
    bg.addColorStop(0.55, tpl.gradMid);
    bg.addColorStop(1, tpl.gradEnd);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle soft atmospheric light glow
    const glow = ctx.createRadialGradient(W * 0.82, H * 0.16, 40, W * 0.82, H * 0.16, W * 0.72);
    glow.addColorStop(0, 'rgba(255,255,255,0.09)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Editorial frame hairlines
    ctx.fillStyle = tpl.accent;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(108, 120, W - 216, 2);
    ctx.fillRect(108, H - 170, W - 216, 2);
    ctx.globalAlpha = 1;

    const maxWidth = W - 216;
    const maxHeight = format === 'wallpaper' ? 760 : format === 'story' ? 1050 : 760;
    let fs = format === 'wallpaper' ? 56 : 64;
    let lines: string[] = [];

    const quoted = language === 'en' ? `“${verseText}”` : `«${verseText}»`;
    const wrap = () => {
      ctx.font = `400 ${fs}px Literata, Georgia, serif`;
      lines = [];
      let line = '';
      for (const word of quoted.split(' ')) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
        else line = test;
      }
      if (line) lines.push(line);
    };
    wrap();
    while (lines.length * fs * 1.48 > maxHeight && fs > 30) { fs -= 4; wrap(); }

    const lineH = fs * 1.48;
    const blockH = lines.length * lineH + 110;
    // Wallpaper places text in lower-middle safe zone so the phone clock never overlaps
    const startY =
      format === 'wallpaper'
        ? Math.max(820, H - 300 - blockH) + fs
        : (H - blockH) / 2 + fs;

    ctx.fillStyle = tpl.accent;
    ctx.fillRect(108, startY - fs - 44, 64, 4);

    ctx.fillStyle = tpl.fg;
    ctx.font = `400 ${fs}px Literata, Georgia, serif`;
    ctx.textBaseline = 'alphabetic';
    lines.forEach((ln, i) => ctx.fillText(ln, 108, startY + i * lineH));

    ctx.fillStyle = tpl.accent;
    ctx.font = '600 36px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${reference} · ${translationShort}`, 108, startY + lines.length * lineH + 34);

    ctx.fillStyle = tpl.muted;
    ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(language === 'en' ? 'Bible · Reading & Study' : 'Biblia · Lectura y estudio', 108, H - 96);
  }, [format, language, reference, tpl, translationShort, verseText]);

  useEffect(() => { if (open) void drawCard(); }, [open, drawCard]);
  if (!open) return null;

  const filePrefix = language === 'en' ? 'bible' : 'biblia';
  const fileName = `${filePrefix}-${reference.replace(/\s+/g, '-').replace(/:/g, '-')}.png`;

  const getBlob = (): Promise<Blob | null> => new Promise((resolve) => canvasRef.current ? canvasRef.current.toBlob((b) => resolve(b), 'image/png') : resolve(null));

  const handleDownload = async () => {
    const blob = await getBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast(t.toasts.imageSaved);
  };

  const handleShare = async () => {
    const blob = await getBlob();
    if (!blob) return;
    const file = new File([blob], fileName, { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: `${verseText} — ${reference} (${translationShort})` });
        return;
      }
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return;
    }
    await handleDownload();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={t.shareTitle}>
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative flex max-h-[92vh] w-full max-w-xl flex-col rounded-t-2xl border sm:rounded-2xl overflow-hidden shadow-2xl" style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)', color: 'var(--ink)' }}>
        <div className="flex items-center justify-between border-b px-5 py-3.5" style={{ borderColor: 'var(--ln)' }}>
          <h2 className="font-serif-title text-lg font-semibold">{t.shareTitle}</h2>
          <button onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-[var(--sf2)]" aria-label={t.close}><X className="h-5 w-5" /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4 space-y-4">
          <div className="flex items-center justify-center rounded-xl p-3" style={{ backgroundColor: 'var(--bg)' }}>
            <canvas ref={canvasRef} className={`rounded-lg shadow-md ${format !== 'post' ? 'max-h-[380px] w-auto' : 'max-h-[340px] w-auto'}`} />
          </div>
          <div className="flex flex-wrap gap-1 rounded-lg p-1" style={{ backgroundColor: 'var(--sf2)' }}>
            <button onClick={() => setFormat('post')} className="rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap" style={format === 'post' ? { backgroundColor: 'var(--sf)', color: 'var(--ink)' } : { color: 'var(--mu)' }}>{t.formatPost}</button>
            <button onClick={() => setFormat('story')} className="rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap" style={format === 'story' ? { backgroundColor: 'var(--sf)', color: 'var(--ink)' } : { color: 'var(--mu)' }}>{t.formatStory}</button>
            <button onClick={() => setFormat('wallpaper')} className="rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap" style={format === 'wallpaper' ? { backgroundColor: 'var(--sf)', color: 'var(--ink)' } : { color: 'var(--mu)' }}>{t.formatWallpaper}</button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {TEMPLATES.map((item) => {
              const active = item.id === templateId;
              return (
                <button key={item.id} onClick={() => setTemplateId(item.id)} className="flex flex-col items-center gap-1.5 rounded-lg border p-2 text-xs font-medium" style={{ borderColor: active ? 'var(--ac)' : 'var(--ln)', backgroundColor: active ? 'var(--ac-soft)' : 'transparent', color: active ? 'var(--ac)' : 'var(--ink)' }}>
                  <span className="h-6 w-full rounded border border-black/10" style={{ background: `linear-gradient(135deg, ${item.gradStart}, ${item.gradEnd})` }} />
                  <span className="truncate w-full text-center">{t.shareTemplates[item.id]}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-2.5 border-t px-5 py-3.5" style={{ borderColor: 'var(--ln)' }}>
          <button onClick={handleDownload} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium hover:bg-[var(--sf2)]" style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}><Download className="h-4 w-4" />{t.downloadPng}</button>
          <button onClick={handleShare} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold" style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}><Share2 className="h-4 w-4" />{t.shareBtn}</button>
        </div>
      </div>
    </div>
  );
}

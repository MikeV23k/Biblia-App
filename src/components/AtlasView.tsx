import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Palette, X } from 'lucide-react';
import { ART_PLATES, ATLAS_MAPS } from '../data/atlas';
import { tStrings } from '../data/i18n';
import type { Lang } from '../data/i18n';

interface AtlasViewProps {
  language: Lang;
  onJump: (bookId: string, chapter: number, verse?: number) => void;
}

export function AtlasView({ language, onJump }: AtlasViewProps) {
  const t = tStrings(language);
  const [subMode, setSubMode] = useState<'maps' | 'art'>('maps');
  const [activeMapId, setActiveMapId] = useState<string>(ATLAS_MAPS[0].id);
  const [activePinId, setActivePinId] = useState<string | null>(ATLAS_MAPS[0].pins[5]?.id || ATLAS_MAPS[0].pins[0].id);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const activeMap = ATLAS_MAPS.find((m) => m.id === activeMapId) || ATLAS_MAPS[0];
  const activePin = activeMap.pins.find((p) => p.id === activePinId) || null;
  const activeArt = lightboxIdx != null ? ART_PLATES[lightboxIdx] : null;

  const handleSelectMap = (mapId: string) => {
    setActiveMapId(mapId);
    const nextMap = ATLAS_MAPS.find((m) => m.id === mapId);
    setActivePinId(nextMap?.pins[0]?.id || null);
  };

  return (
    <div className="space-y-5">
      {/* Sub-mode switcher: Maps / Gallery */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg p-1" style={{ backgroundColor: 'var(--sf2)' }}>
          <button
            onClick={() => setSubMode('maps')}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors"
            style={
              subMode === 'maps'
                ? { backgroundColor: 'var(--sf)', color: 'var(--ink)' }
                : { color: 'var(--mu)' }
            }
          >
            <MapPin className="h-3.5 w-3.5" />
            {t.atlasSubMaps}
          </button>
          <button
            onClick={() => setSubMode('art')}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors"
            style={
              subMode === 'art'
                ? { backgroundColor: 'var(--sf)', color: 'var(--ink)' }
                : { color: 'var(--mu)' }
            }
          >
            <Palette className="h-3.5 w-3.5" />
            {t.atlasSubArt}
          </button>
        </div>

        <p className="text-xs max-w-md" style={{ color: 'var(--mu)' }}>
          {subMode === 'maps' ? t.atlasIntroMaps : t.atlasIntroArt}
        </p>
      </div>

      {subMode === 'maps' ? (
        <div className="space-y-4">
          {/* Map selector pills */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {ATLAS_MAPS.map((m) => {
              const selected = m.id === activeMap.id;
              return (
                <button
                  key={m.id}
                  onClick={() => handleSelectMap(m.id)}
                  className="rounded-xl border px-3.5 py-2.5 text-left transition-colors hover:border-[var(--ac)]"
                  style={{
                    backgroundColor: selected ? 'var(--ac-soft)' : 'var(--sf)',
                    borderColor: selected ? 'var(--ac)' : 'var(--ln)',
                  }}
                >
                  <div
                    className="text-[11px] font-medium"
                    style={{ color: selected ? 'var(--ac)' : 'var(--mu)' }}
                  >
                    {language === 'en' ? m.eraEn : m.eraEs}
                  </div>
                  <div
                    className="font-serif-title mt-0.5 text-sm font-semibold leading-snug"
                    style={{ color: 'var(--ink)' }}
                  >
                    {language === 'en' ? m.titleEn : m.titleEs}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive map stage */}
          <div
            className="overflow-hidden rounded-2xl border"
            style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#dfd4bc]">
              <img
                src={activeMap.image}
                alt={language === 'en' ? activeMap.titleEn : activeMap.titleEs}
                className="h-full w-full object-cover select-none"
                draggable={false}
              />

              {/* Subtle edge vignette for museum print feel */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  boxShadow: 'inset 0 0 48px rgba(45,32,16,0.22)',
                }}
              />

              {/* Interactive numbered pins */}
              {activeMap.pins.map((pin) => {
                const isSelected = pin.id === activePinId;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setActivePinId(pin.id)}
                    aria-label={language === 'en' ? pin.labelEn : pin.labelEs}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border-2 text-[11px] sm:text-xs font-bold shadow-md transition-transform ${
                      isSelected ? 'scale-125 z-10' : 'hover:scale-110'
                    }`}
                    style={{
                      left: `${pin.x}%`,
                      top: `${pin.y}%`,
                      backgroundColor: isSelected ? '#1A535C' : '#F8F2E4',
                      borderColor: isSelected ? '#F8F2E4' : '#5E4224',
                      color: isSelected ? '#FFFFFF' : '#2C1F12',
                    }}
                  >
                    {pin.number}
                  </button>
                );
              })}
            </div>

            {/* Map caption & selected pin details */}
            <div className="border-t p-5 space-y-4" style={{ borderColor: 'var(--ln)' }}>
              {activePin ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px]"
                        style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
                      >
                        {activePin.number}
                      </span>
                      <span>{language === 'en' ? activePin.labelEn : activePin.labelEs}</span>
                      <span style={{ color: 'var(--mu)' }}>·</span>
                      <span style={{ color: 'var(--mu)' }}>
                        {language === 'en' ? activePin.refEn : activePin.refEs}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                      {language === 'en' ? activePin.summaryEn : activePin.summaryEs}
                    </p>
                  </div>

                  <button
                    onClick={() => onJump(activePin.bookId, activePin.chapter, activePin.verse)}
                    className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold whitespace-nowrap"
                    style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
                  >
                    {t.atlasReadPassage}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <p className="text-sm" style={{ color: 'var(--mu)' }}>
                  {t.atlasTapPinHint}
                </p>
              )}

              {/* Quick legend buttons for effortless mobile tapping */}
              <div className="flex flex-wrap gap-1.5 border-t pt-3.5" style={{ borderColor: 'var(--ln)' }}>
                {activeMap.pins.map((pin) => {
                  const isSelected = pin.id === activePinId;
                  return (
                    <button
                      key={pin.id}
                      onClick={() => setActivePinId(pin.id)}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors"
                      style={
                        isSelected
                          ? {
                              borderColor: 'var(--ac)',
                              backgroundColor: 'var(--ac-soft)',
                              color: 'var(--ac)',
                            }
                          : {
                              borderColor: 'var(--ln)',
                              backgroundColor: 'var(--bg)',
                              color: 'var(--ink)',
                            }
                      }
                    >
                      <span className="font-semibold tabular-nums">{pin.number}.</span>
                      <span>{language === 'en' ? pin.labelEn : pin.labelEs}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Classical Biblical Art Gallery */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ART_PLATES.map((plate, idx) => (
            <button
              key={plate.id}
              onClick={() => setLightboxIdx(idx)}
              className="group overflow-hidden rounded-2xl border text-left transition-colors hover:border-[var(--ac)]"
              style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)' }}
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#2b241c]">
                <img
                  src={plate.image}
                  alt={language === 'en' ? plate.titleEn : plate.titleEs}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </div>
              <div className="p-4 space-y-1">
                <div className="text-[11px] font-medium" style={{ color: 'var(--ac)' }}>
                  {language === 'en' ? plate.refEn : plate.refEs}
                </div>
                <h3 className="font-serif-title text-base font-semibold leading-snug">
                  {language === 'en' ? plate.titleEn : plate.titleEs}
                </h3>
                <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--mu)' }}>
                  {language === 'en' ? plate.reflectionEn : plate.reflectionEs}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Museum Lightbox Modal for Biblical Art */}
      {activeArt && lightboxIdx != null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={language === 'en' ? activeArt.titleEn : activeArt.titleEs}
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setLightboxIdx(null)}
          />
          <div
            className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
            style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)', color: 'var(--ink)' }}
          >
            <div className="relative bg-[#1d1812]">
              <img
                src={activeArt.image}
                alt={language === 'en' ? activeArt.titleEn : activeArt.titleEs}
                className="max-h-[50vh] w-full object-contain mx-auto"
              />
              <button
                onClick={() => setLightboxIdx(null)}
                aria-label={t.close}
                className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 sm:p-6 space-y-3">
              <div className="text-xs font-medium" style={{ color: 'var(--ac)' }}>
                {language === 'en' ? activeArt.periodEn : activeArt.periodEs} ·{' '}
                {language === 'en' ? activeArt.refEn : activeArt.refEs}
              </div>
              <h2 className="font-serif-title text-2xl font-semibold leading-tight">
                {language === 'en' ? activeArt.titleEn : activeArt.titleEs}
              </h2>
              <blockquote
                className="font-reading text-base italic leading-relaxed"
                style={{ color: 'var(--ink)' }}
              >
                {language === 'en' ? `“${activeArt.quoteEn}”` : `«${activeArt.quoteEs}»`}
              </blockquote>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--mu)' }}>
                {language === 'en' ? activeArt.reflectionEn : activeArt.reflectionEs}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t" style={{ borderColor: 'var(--ln)' }}>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      setLightboxIdx((lightboxIdx - 1 + ART_PLATES.length) % ART_PLATES.length)
                    }
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border px-3 text-xs font-medium"
                    style={{ borderColor: 'var(--ln)' }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    {t.atlasPrevArt}
                  </button>
                  <button
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % ART_PLATES.length)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border px-3 text-xs font-medium"
                    style={{ borderColor: 'var(--ln)' }}
                  >
                    {t.atlasNextArt}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  onClick={() => {
                    onJump(activeArt.bookId, activeArt.chapter, activeArt.verse);
                    setLightboxIdx(null);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
                >
                  {t.atlasReadPassage}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

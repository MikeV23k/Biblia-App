import type { TranslationMeta } from '../types/bible';

export const TRANSLATIONS: TranslationMeta[] = [
  { id: 'spa_onbv', shortName: 'ONBV', name: 'Biblica® Open Nueva Biblia Viva 2008', language: 'es', era: '2008', style: 'Lenguaje claro y natural', licenseLabel: 'CC BY-SA 4.0', licenseUrl: 'https://ebible.org/Scriptures/details.php?id=spaonbv', attribution: 'Biblica® Open Nueva Biblia Viva™ © 2008 por Biblica, Inc.', recommendedForNewReaders: true },
  { id: 'spa_vbl', shortName: 'VBL', name: 'Versión Biblia Libre', language: 'es', era: 'Contemporánea', style: 'Equilibrio entre fidelidad y claridad', licenseLabel: 'CC BY-SA 4.0', licenseUrl: 'https://ebible.org/Scriptures/details.php?id=spavbl', attribution: 'Versión Biblia Libre © 2018–2024 Jonathan Gallagher y colaboradores.', recommendedForNewReaders: true },
  { id: 'spa_r09', shortName: 'RV1909', name: 'Santa Biblia — Reina-Valera 1909', language: 'es', era: '1909', style: 'Clásica y literaria tradicional', licenseLabel: 'Dominio público', licenseUrl: 'https://ebible.org/Scriptures/details.php?id=spaRV1909', attribution: 'Reina-Valera 1909 (dominio público).', publicDomain: true },
  { id: 'spa_bes', shortName: 'BES', name: 'La Biblia en Español Sencillo', language: 'es', era: 'Actual', style: 'Vocabulario sencillo para leer con facilidad', licenseLabel: 'Licencia abierta', licenseUrl: 'https://ebible.org/Scriptures/details.php?id=spabes', attribution: 'La Biblia en Español Sencillo — vía eBible.org / AudioBiblia.', recommendedForNewReaders: true },
  { id: 'spa_pdt', shortName: 'PDPT', name: 'Palabra de Dios para Ti', language: 'es', era: 'Actual', style: 'Edición abierta de lectura fluida', licenseLabel: 'CC BY 4.0', licenseUrl: 'https://ebible.org/Scriptures/details.php?id=spapddpt', attribution: 'Palabra de Dios para Ti — licencia Creative Commons BY 4.0 (eBible.org).' },
  { id: 'spa_blm', shortName: 'BLM', name: 'Santa Biblia Libre para el Mundo', language: 'es', era: 'Actual', style: 'Literal accesible basada en textos libres', licenseLabel: 'Dominio público', licenseUrl: 'https://ebible.org/Scriptures/details.php?id=spablm', attribution: 'Santa Biblia Libre para el Mundo — vía eBible.org.', publicDomain: true },
  { id: 'spa_rvg', shortName: 'RVG', name: 'Santa Biblia Reina-Valera Gómez', language: 'es', era: '2010', style: 'Revisión tradicional contemporánea', licenseLabel: 'Licencia abierta', licenseUrl: 'https://ebible.org/Scriptures/details.php?id=sparvg', attribution: 'Reina-Valera Gómez — vía eBible.org.' },
  { id: 'BSB', shortName: 'BSB', name: 'Berean Standard Bible', language: 'en', era: '2023', style: 'Inglés moderno, muy claro y preciso', licenseLabel: 'Dominio público (CC0)', licenseUrl: 'https://berean.bible/', attribution: 'Berean Standard Bible (BSB), liberada al dominio público.', publicDomain: true },
  { id: 'eng_web', shortName: 'WEB', name: 'World English Bible Classic', language: 'en', era: '2000+', style: 'Inglés contemporáneo de dominio público', licenseLabel: 'Dominio público', licenseUrl: 'https://ebible.org/Scriptures/details.php?id=eng-web', attribution: 'World English Bible (dominio público).', publicDomain: true },
  { id: 'eng_kjv', shortName: 'KJV', name: 'King James Version', language: 'en', era: '1611 / 1769', style: 'Inglés clásico tradicional', licenseLabel: 'Dominio público', licenseUrl: 'https://ebible.org/Scriptures/details.php?id=eng-kjv2006', attribution: 'King James (Authorized) Version (dominio público).', publicDomain: true },
  { id: 'eng_asv', shortName: 'ASV', name: 'American Standard Version', language: 'en', era: '1901', style: 'Inglés literal de estudio', licenseLabel: 'Dominio público', licenseUrl: 'https://ebible.org/Scriptures/details.php?id=eng-asv', attribution: 'American Standard Version 1901 (dominio público).', publicDomain: true },
];

export const TRANSLATION_MAP: Record<string, TranslationMeta> = Object.fromEntries(
  TRANSLATIONS.map((t) => [t.id, t])
);

const STYLE_EN: Record<string, string> = {
  spa_onbv: 'Clear and natural Spanish',
  spa_vbl: 'Balanced clarity and accuracy',
  spa_r09: 'Classic traditional Spanish',
  spa_bes: 'Simple, easy-to-read Spanish',
  spa_pdt: 'Open edition with smooth flow',
  spa_blm: 'Accessible literal open text',
  spa_rvg: 'Traditional contemporary revision',
  BSB: 'Modern, clear, and accurate English',
  eng_web: 'Contemporary public-domain English',
  eng_kjv: 'Classic traditional English',
  eng_asv: 'Literal study English',
};

const LIC_EN: Record<string, string> = {
  'Dominio público': 'Public domain',
  'Dominio público (CC0)': 'Public domain (CC0)',
  'Licencia abierta': 'Open license',
};

export function getTranslationStyle(t: TranslationMeta, lang: 'es' | 'en'): string {
  return lang === 'en' ? STYLE_EN[t.id] || t.style : t.style;
}

export function getTranslationLicenseLabel(t: TranslationMeta, lang: 'es' | 'en'): string {
  return lang === 'en' ? LIC_EN[t.licenseLabel] || t.licenseLabel : t.licenseLabel;
}

export const DEFAULT_TRANSLATION_BY_LANG: Record<'es' | 'en', string> = {
  es: 'spa_onbv',
  en: 'BSB',
};

export const DEFAULT_COMPARE_BY_LANG: Record<'es' | 'en', string> = {
  es: 'spa_r09',
  en: 'eng_kjv',
};

export const DEFAULT_TRANSLATION_ID = DEFAULT_TRANSLATION_BY_LANG.es;
export const DEFAULT_COMPARE_ID = DEFAULT_COMPARE_BY_LANG.es;

export function getTranslationMeta(id: string): TranslationMeta {
  return TRANSLATION_MAP[id] || TRANSLATIONS[0];
}

export function getExplicitUrlLanguage(): 'es' | 'en' | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang')?.toLowerCase();
    if (paramLang) {
      if (paramLang === 'es' || paramLang.startsWith('es-')) return 'es';
      if (paramLang === 'en' || paramLang.startsWith('en-')) return 'en';
    }

    const path = window.location.pathname.toLowerCase();
    if (path === '/en' || path.startsWith('/en/')) return 'en';
    if (path === '/es' || path.startsWith('/es/')) return 'es';
  } catch {
    // Ignore malformed URL errors
  }
  return null;
}

export function detectPreferredLanguage(): 'es' | 'en' {
  const urlLang = getExplicitUrlLanguage();
  if (urlLang) return urlLang;

  if (typeof navigator !== 'undefined') {
    const candidates =
      Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : [];

    for (const raw of candidates) {
      const code = raw.toLowerCase();
      if (code.startsWith('en')) return 'en';
      if (code.startsWith('es')) return 'es';
    }
  }

  return 'es';
}

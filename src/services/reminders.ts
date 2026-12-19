import type { AppState, ReminderSettings } from '../types/bible';
import type { Lang } from '../data/i18n';
import { todayYmd } from './storage';

export interface GentleBlessing {
  id: string;
  eyebrow: string;
  title: string;
  message: string;
  bookId: string;
  chapter: number;
  verse: number;
  refLabel: string;
}

interface BlessingSeed {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  refEs: string;
  refEn: string;
  titleEs: string;
  titleEn: string;
  messageEs: string;
  messageEn: string;
}

const BLESSING_SEEDS: BlessingSeed[] = [
  {
    id: 'rest',
    bookId: 'MAT',
    chapter: 11,
    verse: 28,
    refEs: 'Mateo 11:28',
    refEn: 'Matthew 11:28',
    titleEs: 'Un respiro para hoy',
    titleEn: 'A quiet breath for today',
    messageEs:
      'Si el día se siente cargado, no tienes que resolverlo todo ahora. Un par de minutos en paz bastan para volver a centrar el corazón.',
    messageEn:
      'If today feels heavy, you do not have to carry everything at once. A couple of quiet minutes are enough to recenter your heart.',
  },
  {
    id: 'shepherd',
    bookId: 'PSA',
    chapter: 23,
    verse: 1,
    refEs: 'Salmos 23:1-3',
    refEn: 'Psalm 23:1-3',
    titleEs: 'Caminas acompañado',
    titleEn: 'You are not walking alone',
    messageEs:
      'Antes de seguir con tus pendientes, detente un instante a recordar que tu valor no depende de tu prisa, sino del cuidado fiel de Dios.',
    messageEn:
      'Before rushing to the next task, pause for a moment to remember your worth is held by God’s steady care, not your speed.',
  },
  {
    id: 'mercies',
    bookId: 'LAM',
    chapter: 3,
    verse: 22,
    refEs: 'Lamentaciones 3:22-23',
    refEn: 'Lamentations 3:22-23',
    titleEs: 'Cada mañana es nueva',
    titleEn: 'New mercies this morning',
    messageEs:
      'Ayer quedó atrás con sus aciertos y errores. Hoy se te ofrece una página limpia para caminar con gracia y gratitud.',
    messageEn:
      'Yesterday’s wins and mistakes are behind you. Today opens a clean page to walk forward with grace and gratitude.',
  },
  {
    id: 'peace',
    bookId: 'PHP',
    chapter: 4,
    verse: 6,
    refEs: 'Filipenses 4:6-7',
    refEn: 'Philippians 4:6-7',
    titleEs: 'Suelta una preocupación',
    titleEn: 'Set one worry down',
    messageEs:
      'Elige una sola inquietud que hoy te dé vueltas en la cabeza, entrégala en una oración sencilla y descansa por un momento.',
    messageEn:
      'Pick one worry that keeps circling your mind today, hand it over in a simple prayer, and give your soul a brief pause.',
  },
  {
    id: 'light',
    bookId: 'PSA',
    chapter: 119,
    verse: 105,
    refEs: 'Salmos 119:105',
    refEn: 'Psalm 119:105',
    titleEs: 'Luz para el siguiente paso',
    titleEn: 'Light for the next step',
    messageEs:
      'No siempre vemos el mapa completo, y está bien. Una breve lectura hoy puede iluminar justo el paso que necesitas dar.',
    messageEn:
      'We rarely see the whole map ahead, and that is okay. A short reading today can light up just the step right in front of you.',
  },
  {
    id: 'courage',
    bookId: 'JOS',
    chapter: 1,
    verse: 9,
    refEs: 'Josué 1:9',
    refEn: 'Joshua 1:9',
    titleEs: 'Ánimo para tu jornada',
    titleEn: 'Courage for the road',
    messageEs:
      'Dondequiera que vayas hoy —trabajo, familia o descanso— recuerda que no te toca sostener todo con tus propias fuerzas.',
    messageEn:
      'Wherever today takes you — work, home, or quiet rest — remember you do not have to hold it all up on your own strength.',
  },
  {
    id: 'love',
    bookId: '1JN',
    chapter: 4,
    verse: 18,
    refEs: '1 Juan 4:18',
    refEn: '1 John 4:18',
    titleEs: 'Amor que ahuyenta el temor',
    titleEn: 'Love that quiets fear',
    messageEs:
      'Cuando el miedo hable más fuerte que la esperanza, vuelve a una promesa sencilla de amor y verdad.',
    messageEn:
      'When fear speaks louder than hope, return to a simple promise of steady love and truth.',
  },
  {
    id: 'wisdom',
    bookId: 'JAS',
    chapter: 1,
    verse: 5,
    refEs: 'Santiago 1:5',
    refEn: 'James 1:5',
    titleEs: 'Si necesitas claridad',
    titleEn: 'When you need clarity',
    messageEs:
      'Antes de tomar una decisión importante hoy, tómate dos minutos para pedir sabiduría con humildad y calma.',
    messageEn:
      'Before making an important choice today, pause for two minutes to ask for calm, honest wisdom.',
  },
];

function parseMinutes(hhmm: string, fallback: number): number {
  const m = hhmm.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return fallback;
  const h = Math.min(23, Math.max(0, Number(m[1])));
  const min = Math.min(59, Math.max(0, Number(m[2])));
  return h * 60 + min;
}

export function isWithinReminderWindow(settings: ReminderSettings, now = new Date()): boolean {
  const current = now.getHours() * 60 + now.getMinutes();
  const start = parseMinutes(settings.windowStart, 9 * 60);
  const end = parseMinutes(settings.windowEnd, 20 * 60);
  if (start <= end) {
    return current >= start && current <= end;
  }
  // Handles overnight window gracefully if user configures it
  return current >= start || current <= end;
}

/** Deterministic daily hash so spontaneous days feel calm & organic (not noisy). */
function dayHash(ymd: string): number {
  let h = 2166136261;
  for (let i = 0; i < ymd.length; i++) {
    h ^= ymd.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function shouldShowGentleBlessing(state: AppState, now = new Date()): boolean {
  const r = state.reminders;
  if (!r || !r.enabled || r.frequency === 'off') return false;
  const today = todayYmd();
  if (r.lastDismissedDate === today) return false;
  if (!isWithinReminderWindow(r, now)) return false;

  if (r.frequency === 'daily') return true;

  // Spontaneous mode: roughly 3–4 calm days per week, never spammy
  const hasActivePlan = Object.keys(state.plans).length > 0;
  if (hasActivePlan && state.streak.lastDate !== today) {
    // Gentle nudge when a plan is active and today hasn't been read yet
    return dayHash(today) % 3 !== 0;
  }
  return dayHash(today) % 2 === 0;
}

export function pickBlessing(
  state: AppState,
  lang: Lang,
  offset = 0
): GentleBlessing {
  const today = todayYmd();
  const idx = (dayHash(today) + offset) % BLESSING_SEEDS.length;
  const seed = BLESSING_SEEDS[idx];
  const hasActivePlan = Object.keys(state.plans).length > 0;
  const kind = state.reminders?.contentKind || 'mixed';

  if ((kind === 'plan' || (kind === 'mixed' && hasActivePlan && offset % 2 === 1)) && hasActivePlan) {
    return {
      id: `plan-${seed.id}`,
      eyebrow: lang === 'es' ? 'Tu lectura te espera' : 'Your reading is waiting',
      title:
        lang === 'es'
          ? 'Unos minutos con tu plan hoy'
          : 'A quiet moment with your plan',
      message:
        lang === 'es'
          ? 'No se trata de cumplir por obligación, sino de regalarte un instante de calma y claridad en tu plan activo.'
          : 'It is never about rushing a checklist — just giving yourself a peaceful moment inside your active reading plan.',
      bookId: seed.bookId,
      chapter: seed.chapter,
      verse: seed.verse,
      refLabel: lang === 'es' ? seed.refEs : seed.refEn,
    };
  }

  return {
    id: seed.id,
    eyebrow: lang === 'es' ? 'Una palabra para tu día' : 'A gentle note for today',
    title: lang === 'es' ? seed.titleEs : seed.titleEn,
    message: lang === 'es' ? seed.messageEs : seed.messageEn,
    bookId: seed.bookId,
    chapter: seed.chapter,
    verse: seed.verse,
    refLabel: lang === 'es' ? seed.refEs : seed.refEn,
  };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function downloadReminderIcs(settings: ReminderSettings, lang: Lang): void {
  const [hh, mm] = (settings.windowStart || '09:00').split(':').map((v) => Number(v) || 0);
  const start = new Date();
  start.setHours(Math.min(23, Math.max(0, hh)), Math.min(59, Math.max(0, mm)), 0, 0);
  if (start.getTime() < Date.now() - 60_000) {
    start.setDate(start.getDate() + 1);
  }
  const end = new Date(start.getTime() + 10 * 60_000);

  const fmtLocal = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(
      d.getMinutes()
    )}00`;

  const fmtUtc = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
      d.getUTCHours()
    )}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

  const rrule =
    settings.frequency === 'spontaneous'
      ? 'RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR'
      : 'RRULE:FREQ=DAILY';

  const summary =
    lang === 'es' ? 'Momento con la Biblia' : 'Quiet moment with the Bible';
  const desc =
    lang === 'es'
      ? `Lee un capítulo o un versículo a tu ritmo.${
          typeof window !== 'undefined' ? ` Abrir: ${window.location.origin}/?tab=hoy` : ''
        }`
      : `Pause for a short chapter or verse at your own pace.${
          typeof window !== 'undefined' ? ` Open: ${window.location.origin}/?tab=hoy` : ''
        }`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Biblia Lectura y Estudio//Reminders//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:biblia-reminder-${Date.now()}@local`,
    `DTSTAMP:${fmtUtc(new Date())}`,
    `DTSTART:${fmtLocal(start)}`,
    `DTEND:${fmtLocal(end)}`,
    rrule,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(desc)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(summary)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = lang === 'es' ? 'recordatorio-biblia.ics' : 'bible-reminder.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function canUseBrowserNotifications(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function maybeSendBrowserNotification(
  blessing: GentleBlessing,
  settings: ReminderSettings
): boolean {
  if (!settings.enabled || !settings.browserNotify) return false;
  if (!canUseBrowserNotifications()) return false;
  if (Notification.permission !== 'granted') return false;
  const today = todayYmd();
  if (settings.lastNotifiedDate === today) return false;

  try {
    const n = new Notification(blessing.title, {
      body: `${blessing.message} (${blessing.refLabel})`,
      icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
      tag: 'biblia-gentle-reminder',
    });
    n.onclick = () => {
      try {
        window.focus();
      } catch {
        // ignore
      }
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}

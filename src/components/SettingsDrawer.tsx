import { useRef, useState } from 'react';
import {
  Bell,
  CalendarPlus,
  Check,
  Download,
  ExternalLink,
  HardDrive,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { tStrings } from '../data/i18n';
import {
  getTranslationLicenseLabel,
  getTranslationMeta,
  getTranslationStyle,
  TRANSLATIONS,
} from '../data/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { clearTranslationMemoryCache, downloadTranslationOffline } from '../services/bibleApi';
import { deleteOfflinePack } from '../services/bibleDb';
import { canUseBrowserNotifications, downloadReminderIcs } from '../services/reminders';
import { exportBackupJson, parseBackupJson } from '../services/storage';
import type {
  AppState,
  OfflinePackInfo,
  ReadingFont,
  ReminderContentKind,
  ReminderFrequency,
  ThemeMode,
} from '../types/bible';

const FONTS: ReadingFont[] = [
  'Literata',
  'Lora',
  'EB Garamond',
  'Source Serif 4',
  'Atkinson Hyperlegible',
];

const THEMES: Array<{ id: ThemeMode; preview: string }> = [
  { id: 'auto', preview: 'linear-gradient(135deg,#f6f7f7 50%,#0e1517 50%)' },
  { id: 'light', preview: '#f6f7f7' },
  { id: 'sepia', preview: '#efe6d5' },
  { id: 'dark', preview: '#0e1517' },
  { id: 'navy', preview: '#0a1222' },
];

interface SettingsDrawerProps {
  open: boolean;
  state: AppState;
  offlinePacks: OfflinePackInfo[];
  onRefreshPacks: () => Promise<void>;
  onUpdateState: (patch: Partial<AppState>) => void;
  onRestoreBackup: (next: AppState) => void;
  onResetReadChapters: () => void;
  onResetPlansAndMemory: () => void;
  onResetAll: () => void;
  onPreviewBlessing: () => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function SettingsDrawer({
  open,
  state,
  offlinePacks,
  onRefreshPacks,
  onUpdateState,
  onRestoreBackup,
  onResetReadChapters,
  onResetPlansAndMemory,
  onResetAll,
  onPreviewBlessing,
  onClose,
  onToast,
}: SettingsDrawerProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [section, setSection] = useState<'lectura' | 'recordatorios' | 'offline' | 'datos' | 'licencias'>('lectura');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [dlProgress, setDlProgress] = useState({ pct: 0, label: '' });
  const [armedReset, setArmedReset] = useState<'read' | 'plans' | 'all' | null>(null);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const lang = getTranslationMeta(state.ver).language;
  const t = tStrings(lang);
  const packMap = new Map(offlinePacks.map((p) => [p.translationId, p]));

  const handleDownloadPack = async (id: string) => {
    if (downloadingId) return;
    setDownloadingId(id);
    setDlProgress({ pct: 5, label: t.startingDownload });
    try {
      await downloadTranslationOffline(id, (pct, label) => {
        setDlProgress({ pct, label });
      }, lang);
      await onRefreshPacks();
      onToast(t.toasts.packSaved);
    } catch {
      onToast(t.toasts.packFailed);
    } finally {
      setDownloadingId(null);
      setDlProgress({ pct: 0, label: '' });
    }
  };

  const handleDeletePack = async (id: string) => {
    await deleteOfflinePack(id);
    clearTranslationMemoryCache(id);
    await onRefreshPacks();
    onToast(t.toasts.packDeleted);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseBackupJson(text);
    if (!parsed) {
      onToast(t.toasts.invalidBackup);
      return;
    }
    onRestoreBackup(parsed);
    onToast(t.toasts.backupRestored);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t.settingsAria}>
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />
      <aside
        className="relative flex h-full w-full max-w-md flex-col border-l shadow-2xl"
        style={{ backgroundColor: 'var(--sf)', borderColor: 'var(--ln)', color: 'var(--ink)' }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--ln)' }}>
          <h2 className="font-serif-title text-lg font-semibold">{t.settingsTitle}</h2>
          <button
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-[var(--sf2)]"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1 border-b px-4 py-2 overflow-x-auto" style={{ borderColor: 'var(--ln)' }}>
          {(
            [
              ['lectura', t.tabReading],
              ['recordatorios', t.tabReminders],
              ['offline', t.tabOffline],
              ['datos', t.tabBackup],
              ['licencias', t.tabLicenses],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => {
                setSection(id);
                setArmedReset(null);
              }}
              className="whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition-colors"
              style={
                section === id
                  ? { backgroundColor: 'var(--ac-soft)', color: 'var(--ac)' }
                  : { color: 'var(--mu)' }
              }
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {section === 'lectura' && (
            <>
              <div>
                <h3 className="text-xs font-semibold mb-2.5" style={{ color: 'var(--mu)' }}>
                  {t.readingTheme}
                </h3>
                <div className="grid grid-cols-5 gap-2">
                  {THEMES.map((item) => {
                    const active = state.theme === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => onUpdateState({ theme: item.id })}
                        className="flex flex-col items-center gap-1.5 rounded-lg border p-2 text-[11px] font-medium"
                        style={{
                          borderColor: active ? 'var(--ac)' : 'var(--ln)',
                          backgroundColor: active ? 'var(--ac-soft)' : 'transparent',
                          color: active ? 'var(--ac)' : 'var(--ink)',
                        }}
                      >
                        <span
                          className="h-6 w-6 rounded-full border border-black/15"
                          style={{ background: item.preview }}
                        />
                        <span>{t.themes[item.id]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold mb-2.5" style={{ color: 'var(--mu)' }}>
                  {t.fontFamily}
                </h3>
                <div className="space-y-1.5">
                  {FONTS.map((f) => {
                    const active = state.font === f;
                    return (
                      <button
                        key={f}
                        onClick={() => onUpdateState({ font: f })}
                        className="flex min-h-[44px] w-full items-center justify-between rounded-lg border px-3.5 text-sm"
                        style={{
                          fontFamily: `'${f}', Georgia, serif`,
                          borderColor: active ? 'var(--ac)' : 'var(--ln)',
                          backgroundColor: active ? 'var(--ac-soft)' : 'transparent',
                          color: 'var(--ink)',
                        }}
                      >
                        <span>{f}</span>
                        {active && <Check className="h-4 w-4" style={{ color: 'var(--ac)' }} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold" style={{ color: 'var(--mu)' }}>
                    {t.fontSize}
                  </h3>
                  <span className="text-xs font-medium tabular-nums">
                    {Math.round((state.fontSize / 19) * 100)}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onUpdateState({ fontSize: Math.max(15, state.fontSize - 2) })}
                    className="h-10 flex-1 rounded-lg border text-sm font-medium"
                    style={{ borderColor: 'var(--ln)' }}
                  >
                    A−
                  </button>
                  <button
                    onClick={() => onUpdateState({ fontSize: 19 })}
                    className="h-10 flex-1 rounded-lg border text-xs font-medium"
                    style={{ borderColor: 'var(--ln)' }}
                  >
                    {t.normal}
                  </button>
                  <button
                    onClick={() => onUpdateState({ fontSize: Math.min(30, state.fontSize + 2) })}
                    className="h-10 flex-1 rounded-lg border text-sm font-medium"
                    style={{ borderColor: 'var(--ln)' }}
                  >
                    A+
                  </button>
                </div>
              </div>

              <div className="space-y-3 border-t pt-4" style={{ borderColor: 'var(--ln)' }}>
                {(
                  [
                    ['showDropCap', t.dropCapOption],
                    ['showHeadings', t.headingsOption],
                    ['glossaryHints', t.glossaryOption],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(state[key])}
                      onChange={(e) => onUpdateState({ [key]: e.target.checked })}
                      className="h-4 w-4 accent-[var(--ac)]"
                    />
                  </label>
                ))}
              </div>

              {!isInstalled && (isInstallable || isIOS) && (
                <div className="rounded-xl border p-4 space-y-2.5" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--ln)' }}>
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Smartphone className="h-4 w-4" style={{ color: 'var(--ac)' }} />
                    {t.installPhoneTitle}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--mu)' }}>
                    {t.installPhoneDesc}
                  </p>
                  <button
                    onClick={() => {
                      if (isInstallable) {
                        void install();
                      } else {
                        setShowIOSGuide((s) => !s);
                      }
                    }}
                    className="min-h-[42px] w-full rounded-lg text-sm font-semibold"
                    style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
                  >
                    {t.installNowBtn}
                  </button>
                  {showIOSGuide && (
                    <p className="text-xs leading-relaxed pt-1" style={{ color: 'var(--ink-soft)' }}>
                      {t.iosGuide}
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          {section === 'recordatorios' && (() => {
            const rem = state.reminders;
            const updateRem = (patch: Partial<typeof rem>) =>
              onUpdateState({ reminders: { ...rem, ...patch } });
            const notifSupported = canUseBrowserNotifications();
            const notifPerm = notifSupported ? Notification.permission : 'unsupported';

            const handleAskPermission = async () => {
              if (!notifSupported) return;
              try {
                const res = await Notification.requestPermission();
                if (res === 'granted') {
                  updateRem({ enabled: true, browserNotify: true });
                  onToast(t.remindersNotifyEnabled);
                } else {
                  updateRem({ browserNotify: false });
                  onToast(t.remindersNotifyBlocked);
                }
              } catch {
                onToast(t.remindersNotifyBlocked);
              }
            };

            return (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="font-serif-title text-base font-semibold">{t.remindersTitle}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--mu)' }}>
                    {t.remindersDesc}
                  </p>
                </div>

                <label
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-sm font-medium"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--ln)' }}
                >
                  <span>{t.remindersEnable}</span>
                  <input
                    type="checkbox"
                    checked={rem.enabled}
                    onChange={(e) =>
                      updateRem({
                        enabled: e.target.checked,
                        frequency:
                          e.target.checked && rem.frequency === 'off'
                            ? 'spontaneous'
                            : rem.frequency,
                      })
                    }
                    className="h-4 w-4 accent-[var(--ac)]"
                  />
                </label>

                <div className="space-y-2">
                  <div className="text-xs font-semibold" style={{ color: 'var(--mu)' }}>
                    {t.remindersFreq}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['off', t.remindersFreqOff],
                        ['daily', t.remindersFreqDaily],
                        ['spontaneous', t.remindersFreqSpontaneous],
                      ] as Array<[ReminderFrequency, string]>
                    ).map(([id, label]) => {
                      const active = rem.frequency === id;
                      return (
                        <button
                          key={id}
                          onClick={() => updateRem({ frequency: id, enabled: id !== 'off' })}
                          className="min-h-[40px] rounded-lg border px-2 text-xs font-medium transition-colors"
                          style={{
                            borderColor: active ? 'var(--ac)' : 'var(--ln)',
                            backgroundColor: active ? 'var(--ac-soft)' : 'transparent',
                            color: active ? 'var(--ac)' : 'var(--ink)',
                          }}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  {rem.frequency === 'spontaneous' && (
                    <p className="text-[11px] leading-relaxed" style={{ color: 'var(--mu)' }}>
                      {t.remindersFreqSpontaneousHint}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold" style={{ color: 'var(--mu)' }}>
                    {t.remindersWindow}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs space-y-1" style={{ color: 'var(--mu)' }}>
                      <span>{t.remindersFrom}</span>
                      <input
                        type="time"
                        value={rem.windowStart}
                        onChange={(e) => updateRem({ windowStart: e.target.value })}
                        className="block min-h-[42px] w-full rounded-lg border px-3 text-sm"
                        style={{
                          backgroundColor: 'var(--bg)',
                          borderColor: 'var(--ln)',
                          color: 'var(--ink)',
                        }}
                      />
                    </label>
                    <label className="text-xs space-y-1" style={{ color: 'var(--mu)' }}>
                      <span>{t.remindersTo}</span>
                      <input
                        type="time"
                        value={rem.windowEnd}
                        onChange={(e) => updateRem({ windowEnd: e.target.value })}
                        className="block min-h-[42px] w-full rounded-lg border px-3 text-sm"
                        style={{
                          backgroundColor: 'var(--bg)',
                          borderColor: 'var(--ln)',
                          color: 'var(--ink)',
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold" style={{ color: 'var(--mu)' }}>
                    {t.remindersKind}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['verse', t.remindersKindVerse],
                        ['plan', t.remindersKindPlan],
                        ['mixed', t.remindersKindMixed],
                      ] as Array<[ReminderContentKind, string]>
                    ).map(([id, label]) => {
                      const active = rem.contentKind === id;
                      return (
                        <button
                          key={id}
                          onClick={() => updateRem({ contentKind: id })}
                          className="min-h-[40px] rounded-lg border px-2 text-xs font-medium leading-tight"
                          style={{
                            borderColor: active ? 'var(--ac)' : 'var(--ln)',
                            backgroundColor: active ? 'var(--ac-soft)' : 'transparent',
                            color: active ? 'var(--ac)' : 'var(--ink)',
                          }}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className="rounded-xl border p-4 space-y-2.5"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--ln)' }}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <Bell className="h-4 w-4" style={{ color: 'var(--ac)' }} />
                    {t.remindersNotifyTitle}
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--mu)' }}>
                    {t.remindersNotifyDesc}
                  </p>
                  {!notifSupported ? (
                    <p className="text-xs" style={{ color: 'var(--mu)' }}>
                      {t.remindersNotifyUnsupported}
                    </p>
                  ) : notifPerm === 'granted' ? (
                    <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-medium">
                      <span style={{ color: 'var(--ok)' }}>{t.remindersNotifyGranted}</span>
                      <input
                        type="checkbox"
                        checked={rem.browserNotify}
                        onChange={(e) => updateRem({ browserNotify: e.target.checked })}
                        className="h-4 w-4 accent-[var(--ac)]"
                      />
                    </label>
                  ) : notifPerm === 'denied' ? (
                    <p className="text-xs font-medium" style={{ color: 'var(--err)' }}>
                      {t.remindersNotifyDenied}
                    </p>
                  ) : (
                    <button
                      onClick={() => void handleAskPermission()}
                      className="min-h-[40px] w-full rounded-lg border px-3 text-xs font-semibold"
                      style={{ borderColor: 'var(--ln)', backgroundColor: 'var(--sf)', color: 'var(--ac)' }}
                    >
                      {t.remindersNotifyAsk}
                    </button>
                  )}
                </div>

                <div
                  className="rounded-xl border p-4 space-y-2.5"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--ln)' }}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <CalendarPlus className="h-4 w-4" style={{ color: 'var(--ac)' }} />
                    {t.remindersIcsTitle}
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--mu)' }}>
                    {t.remindersIcsDesc}
                  </p>
                  <button
                    onClick={() => {
                      downloadReminderIcs(rem, lang);
                      onToast(t.remindersIcsDone);
                    }}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold"
                    style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
                  >
                    <CalendarPlus className="h-4 w-4" />
                    {t.remindersIcsBtn}
                  </button>
                </div>

                <button
                  onClick={() => {
                    onPreviewBlessing();
                    onClose();
                  }}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border px-4 text-xs font-medium hover:border-[var(--ac)]"
                  style={{ borderColor: 'var(--ln)', color: 'var(--ink)' }}
                >
                  <Sparkles className="h-4 w-4" style={{ color: 'var(--ac)' }} />
                  {t.remindersPreviewBtn}
                </button>
              </div>
            );
          })()}

          {section === 'offline' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--mu)' }}>
                {t.offlineIntro}
              </p>

              <div className="space-y-2.5">
                {TRANSLATIONS.map((tr) => {
                  const pack = packMap.get(tr.id);
                  const isBusy = downloadingId === tr.id;
                  const isCurrent = state.ver === tr.id;
                  return (
                    <div
                      key={tr.id}
                      className="rounded-xl border p-3.5 space-y-2"
                      style={{
                        borderColor: isCurrent ? 'var(--ac)' : 'var(--ln)',
                        backgroundColor: 'var(--bg)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-sm font-semibold">
                            <span>{tr.shortName}</span>
                            <span className="text-xs font-normal" style={{ color: 'var(--mu)' }}>
                              · {tr.language === 'es' ? t.langSpanish : t.langEnglish}
                            </span>
                            {tr.recommendedForNewReaders && (
                              <span className="text-xs font-medium" style={{ color: 'var(--ac)' }}>
                                · {t.clearTag}
                              </span>
                            )}
                          </div>
                          <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--mu)' }}>
                            {getTranslationStyle(tr, lang)} · {getTranslationLicenseLabel(tr, lang)}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {pack ? (
                            <button
                              onClick={() => handleDeletePack(tr.id)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border hover:text-[var(--err)]"
                              style={{ borderColor: 'var(--ln)', color: 'var(--mu)' }}
                              aria-label={`${t.remove} ${tr.shortName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleDownloadPack(tr.id)}
                              disabled={Boolean(downloadingId)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium disabled:opacity-50"
                              style={{ borderColor: 'var(--ln)', backgroundColor: 'var(--sf)' }}
                            >
                              <Download className="h-3.5 w-3.5" />
                              {t.download}
                            </button>
                          )}
                        </div>
                      </div>

                      {pack && (
                        <div className="flex items-center justify-between text-xs" style={{ color: 'var(--ok)' }}>
                          <span className="inline-flex items-center gap-1">
                            <HardDrive className="h-3.5 w-3.5" /> {t.savedOfflineCount(pack.chaptersCount)}
                          </span>
                          {!isCurrent && (
                            <button
                              onClick={() => {
                                onUpdateState({ ver: tr.id });
                                onToast(tStrings(tr.language).toasts.usingVer(tr.shortName));
                              }}
                              className="underline font-medium"
                              style={{ color: 'var(--ac)' }}
                            >
                              {t.readThis}
                            </button>
                          )}
                        </div>
                      )}

                      {isBusy && (
                        <div className="space-y-1 pt-1">
                          <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--sf2)' }}>
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${dlProgress.pct}%`, backgroundColor: 'var(--ac)' }}
                            />
                          </div>
                          <p className="text-[11px]" style={{ color: 'var(--mu)' }}>
                            {dlProgress.label}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {section === 'datos' && (
            <div className="space-y-6">
              <div className="space-y-2.5">
                <h3 className="font-serif-title text-base font-semibold">{t.backupTitle}</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--mu)' }}>
                  {t.backupDesc}
                </p>
                <div className="flex gap-2.5 pt-1">
                  <button
                    onClick={() => {
                      exportBackupJson(state);
                      onUpdateState({ lastBackupDate: new Date().toISOString().slice(0, 10) });
                      onToast(t.toasts.backupExported);
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold"
                    style={{ backgroundColor: 'var(--ac)', color: 'var(--on)' }}
                  >
                    <Download className="h-4 w-4" />
                    {t.exportJson}
                  </button>
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 text-xs font-medium"
                    style={{ borderColor: 'var(--ln)' }}
                  >
                    <Upload className="h-4 w-4" />
                    {t.restore}
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={handleImportFile}
                  />
                </div>
              </div>

              <div className="space-y-2.5 border-t pt-5" style={{ borderColor: 'var(--ln)' }}>
                <h3 className="font-serif-title text-base font-semibold">{t.resetTitle}</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--mu)' }}>
                  {t.resetDesc}
                </p>
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      if (armedReset === 'read') {
                        onResetReadChapters();
                        setArmedReset(null);
                      } else {
                        setArmedReset('read');
                      }
                    }}
                    className="min-h-[42px] w-full rounded-lg border px-3 text-left text-xs font-medium"
                    style={{ borderColor: 'var(--ln)', color: armedReset === 'read' ? 'var(--err)' : 'var(--ink)' }}
                  >
                    {armedReset === 'read' ? t.resetReadConfirm : t.resetReadLabel}
                  </button>

                  <button
                    onClick={() => {
                      if (armedReset === 'plans') {
                        onResetPlansAndMemory();
                        setArmedReset(null);
                      } else {
                        setArmedReset('plans');
                      }
                    }}
                    className="min-h-[42px] w-full rounded-lg border px-3 text-left text-xs font-medium"
                    style={{ borderColor: 'var(--ln)', color: armedReset === 'plans' ? 'var(--err)' : 'var(--ink)' }}
                  >
                    {armedReset === 'plans' ? t.resetPlansConfirm : t.resetPlansLabel}
                  </button>

                  <button
                    onClick={() => {
                      if (armedReset === 'all') {
                        onResetAll();
                        setArmedReset(null);
                      } else {
                        setArmedReset('all');
                      }
                    }}
                    className="min-h-[42px] w-full rounded-lg border px-3 text-left text-xs font-medium"
                    style={{ borderColor: 'var(--err)', color: 'var(--err)' }}
                  >
                    {armedReset === 'all' ? t.resetAllConfirm : t.resetAllLabel}
                  </button>
                </div>
              </div>
            </div>
          )}

          {section === 'licencias' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--mu)' }}>
                {t.licensesIntro}{' '}
                <a
                  href="https://bible.helloao.org/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                  style={{ color: 'var(--ac)' }}
                >
                  Free Use Bible API (AO Lab)
                </a>{' '}
                {t.andEbible}
              </p>

              <div className="divide-y" style={{ borderColor: 'var(--ln)' }}>
                {TRANSLATIONS.map((tr) => (
                  <div key={tr.id} className="py-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                        {tr.name} ({tr.shortName})
                      </span>
                      <a
                        href={tr.licenseUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 shrink-0"
                        style={{ color: 'var(--ac)' }}
                      >
                        {getTranslationLicenseLabel(tr, lang)}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <p style={{ color: 'var(--mu)' }}>{tr.attribution}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

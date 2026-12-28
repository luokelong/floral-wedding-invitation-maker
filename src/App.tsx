import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { InvitationCanvas, THEME_OPTIONS } from './components/InvitationCanvas';
import type {
  HostContext,
  HostTier,
  InvitationFormState,
  InvitationLayoutMode,
  PaperSize,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'floral-wedding-invitation-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const DEFAULT_FORM_STATE: InvitationFormState = {
  hostLine1: 'Together',
  hostLine2: 'with their families',
  partnerOne: 'Hannah',
  conjunction: 'and',
  partnerTwo: 'Francisco',
  inviteLine1: 'joyfully invite you to',
  inviteLine2: 'their wedding celebration',
  eventDate: 'October 26, 2037',
  eventTime: "Three o'clock in the afternoon",
  venueLine1: '123 Anywhere St.,',
  venueLine2: 'Any City',
  receptionNote: 'reception to follow',
  layoutMode: 'full-page',
  showCropMarks: true,
  includeRsvpPage: false,
  rsvpHeading: 'R.S.V.P.',
  rsvpSubheading: 'Kindly reply by',
  rsvpDeadline: 'September 15, 2037',
  rsvpAcceptLabel: 'Joyfully accepts',
  rsvpDeclineLabel: 'Regretfully declines',
  rsvpNoteLabel: 'Dietary notes or favorite song:',
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));

function readString(
  raw: Record<string, unknown>,
  key: keyof InvitationFormState,
  fallback: string,
  maxLen: number
): string {
  const val = raw[key];
  return typeof val === 'string' ? val.slice(0, maxLen) : fallback;
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: InvitationFormState
): InvitationFormState {
  const layoutMode: InvitationLayoutMode =
    raw.layoutMode === 'full-page' || raw.layoutMode === 'two-up'
      ? raw.layoutMode
      : defaults.layoutMode;

  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    hostLine1: readString(raw, 'hostLine1', defaults.hostLine1, 40),
    hostLine2: readString(raw, 'hostLine2', defaults.hostLine2, 40),
    partnerOne: readString(raw, 'partnerOne', defaults.partnerOne, 28),
    conjunction: readString(raw, 'conjunction', defaults.conjunction, 12),
    partnerTwo: readString(raw, 'partnerTwo', defaults.partnerTwo, 28),
    inviteLine1: readString(raw, 'inviteLine1', defaults.inviteLine1, 48),
    inviteLine2: readString(raw, 'inviteLine2', defaults.inviteLine2, 48),
    eventDate: readString(raw, 'eventDate', defaults.eventDate, 36),
    eventTime: readString(raw, 'eventTime', defaults.eventTime, 48),
    venueLine1: readString(raw, 'venueLine1', defaults.venueLine1, 48),
    venueLine2: readString(raw, 'venueLine2', defaults.venueLine2, 48),
    receptionNote: readString(raw, 'receptionNote', defaults.receptionNote, 48),
    layoutMode,
    showCropMarks:
      typeof raw.showCropMarks === 'boolean' ? raw.showCropMarks : defaults.showCropMarks,
    includeRsvpPage:
      typeof raw.includeRsvpPage === 'boolean'
        ? raw.includeRsvpPage
        : defaults.includeRsvpPage,
    rsvpHeading: readString(raw, 'rsvpHeading', defaults.rsvpHeading, 24),
    rsvpSubheading: readString(raw, 'rsvpSubheading', defaults.rsvpSubheading, 36),
    rsvpDeadline: readString(raw, 'rsvpDeadline', defaults.rsvpDeadline, 36),
    rsvpAcceptLabel: readString(raw, 'rsvpAcceptLabel', defaults.rsvpAcceptLabel, 32),
    rsvpDeclineLabel: readString(raw, 'rsvpDeclineLabel', defaults.rsvpDeclineLabel, 32),
    rsvpNoteLabel: readString(raw, 'rsvpNoteLabel', defaults.rsvpNoteLabel, 48),
    paperSize,
    themeId,
  };
}

function toSafeFilename(partnerOne: string, partnerTwo: string): string {
  const combined = [partnerOne.trim(), partnerTwo.trim()].filter(Boolean).join('-and-');
  const slug = combined
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return slug ? `${slug}-wedding-invitation.pdf` : `${TOOL_SLUG}.pdf`;
}

const INPUT_CLASS =
  'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  maxLength: number;
  placeholder?: string;
  onChange: (value: string) => void;
}

function TextField({
  id,
  label,
  value,
  maxLength,
  placeholder,
  onChange,
}: TextFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-slate-700 truncate">
          {label}
        </label>
        <span className="text-[11px] text-slate-400 font-mono font-tabular shrink-0">
          {value.length}/{maxLength}
        </span>
      </div>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={INPUT_CLASS}
      />
    </div>
  );
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const { paperSize, themeId, includeRsvpPage, layoutMode, showCropMarks } = formState;
  const pageCount = includeRsvpPage ? 2 : 1;

  const updateFormField = useCallback(
    <K extends keyof InvitationFormState>(field: K, value: InvitationFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  // Keep ref array trimmed cleanly when pageCount changes
  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Invitation reset',
      detail: 'Restored sample wedding wording, Full Page layout, US Letter, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(formState.partnerOne, formState.partnerTwo);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const themeSectionNumber = includeRsvpPage ? 4 : 3;

  const controls = (
    <>
      {/* 1. Layout & Pages */}
      <section aria-labelledby="section-layout" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-layout" className="text-xs font-semibold text-slate-900">
            1. Layout &amp; Pages
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Print Format</span>
          <div
            role="group"
            aria-label="Print layout format"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {(
              [
                { id: 'full-page', label: 'Full Page' },
                { id: 'two-up', label: '2-Up (5×7 in)' },
              ] as const
            ).map((option) => {
              const active = layoutMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFormField('layoutMode', option.id)}
                  className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 leading-snug">
            {layoutMode === 'two-up'
              ? 'Prints two true-scale 5 × 7 in cards per sheet ready for A7 envelopes.'
              : 'Prints one upright full-page invitation centered within 36 pt margins.'}
          </p>
        </div>

        {layoutMode === 'two-up' ? (
          <label
            htmlFor="toggle-crop-marks"
            className="flex items-start gap-2.5 pt-0.5 cursor-pointer select-none"
          >
            <input
              id="toggle-crop-marks"
              type="checkbox"
              checked={showCropMarks}
              onChange={(e) => updateFormField('showCropMarks', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 accent-slate-900 cursor-pointer"
            />
            <span className="min-w-0">
              <span className="text-xs font-medium text-slate-800 block leading-snug">
                Show exterior crop marks
              </span>
              <span className="text-[11px] text-slate-500 block leading-snug mt-0.5">
                Adds hairline trim guides outside card corners for clean cutting.
              </span>
            </span>
          </label>
        ) : null}

        <label
          htmlFor="toggle-rsvp-page"
          className="flex items-start gap-2.5 pt-0.5 cursor-pointer select-none"
        >
          <input
            id="toggle-rsvp-page"
            type="checkbox"
            checked={includeRsvpPage}
            onChange={(e) => updateFormField('includeRsvpPage', e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 accent-slate-900 cursor-pointer"
          />
          <span className="min-w-0">
            <span className="text-xs font-medium text-slate-800 block leading-snug">
              Include Matching RSVP Card (Page 2)
            </span>
            <span className="text-[11px] text-slate-500 block leading-snug mt-0.5">
              {layoutMode === 'two-up'
                ? 'Appends two upright 5 × 3.5 in botanical RSVP cards on Page 2.'
                : 'Appends a coordinated full-page botanical RSVP card on Page 2.'}
            </span>
          </span>
        </label>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Invitation Details */}
      <section aria-labelledby="section-invitation" className="space-y-3.5">
        <h2 id="section-invitation" className="text-xs font-semibold text-slate-900">
          2. Invitation Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextField
            id="host-line-1"
            label="Host Line 1"
            value={formState.hostLine1}
            maxLength={40}
            placeholder="Together"
            onChange={(v) => updateFormField('hostLine1', v)}
          />
          <TextField
            id="host-line-2"
            label="Host Line 2"
            value={formState.hostLine2}
            maxLength={40}
            placeholder="with their families"
            onChange={(v) => updateFormField('hostLine2', v)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextField
            id="partner-one"
            label="Partner 1"
            value={formState.partnerOne}
            maxLength={28}
            placeholder="Hannah"
            onChange={(v) => updateFormField('partnerOne', v)}
          />
          <TextField
            id="partner-two"
            label="Partner 2"
            value={formState.partnerTwo}
            maxLength={28}
            placeholder="Francisco"
            onChange={(v) => updateFormField('partnerTwo', v)}
          />
        </div>

        <TextField
          id="conjunction"
          label="Conjunction Word"
          value={formState.conjunction}
          maxLength={12}
          placeholder="and"
          onChange={(v) => updateFormField('conjunction', v)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextField
            id="invite-line-1"
            label="Invitation Line 1"
            value={formState.inviteLine1}
            maxLength={48}
            placeholder="joyfully invite you to"
            onChange={(v) => updateFormField('inviteLine1', v)}
          />
          <TextField
            id="invite-line-2"
            label="Invitation Line 2"
            value={formState.inviteLine2}
            maxLength={48}
            placeholder="their wedding celebration"
            onChange={(v) => updateFormField('inviteLine2', v)}
          />
        </div>

        <TextField
          id="event-date"
          label="Wedding Date"
          value={formState.eventDate}
          maxLength={36}
          placeholder="October 26, 2037"
          onChange={(v) => updateFormField('eventDate', v)}
        />

        <TextField
          id="event-time"
          label="Ceremony Time"
          value={formState.eventTime}
          maxLength={48}
          placeholder="Three o'clock in the afternoon"
          onChange={(v) => updateFormField('eventTime', v)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextField
            id="venue-line-1"
            label="Venue / Address Line 1"
            value={formState.venueLine1}
            maxLength={48}
            placeholder="123 Anywhere St.,"
            onChange={(v) => updateFormField('venueLine1', v)}
          />
          <TextField
            id="venue-line-2"
            label="City / Address Line 2"
            value={formState.venueLine2}
            maxLength={48}
            placeholder="Any City"
            onChange={(v) => updateFormField('venueLine2', v)}
          />
        </div>

        <TextField
          id="reception-note"
          label="Reception / Closing Note"
          value={formState.receptionNote}
          maxLength={48}
          placeholder="reception to follow"
          onChange={(v) => updateFormField('receptionNote', v)}
        />
      </section>

      {/* 3. Matching RSVP Card (shown when Page 2 is enabled) */}
      {includeRsvpPage ? (
        <>
          <div className="border-t border-slate-100" />
          <section aria-labelledby="section-rsvp" className="space-y-3.5">
            <h2 id="section-rsvp" className="text-xs font-semibold text-slate-900">
              3. Matching RSVP Card
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextField
                id="rsvp-heading"
                label="RSVP Heading"
                value={formState.rsvpHeading}
                maxLength={24}
                placeholder="R.S.V.P."
                onChange={(v) => updateFormField('rsvpHeading', v)}
              />
              <TextField
                id="rsvp-subheading"
                label="Reply Prompt"
                value={formState.rsvpSubheading}
                maxLength={36}
                placeholder="Kindly reply by"
                onChange={(v) => updateFormField('rsvpSubheading', v)}
              />
            </div>

            <TextField
              id="rsvp-deadline"
              label="Reply-By Date"
              value={formState.rsvpDeadline}
              maxLength={36}
              placeholder="September 15, 2037"
              onChange={(v) => updateFormField('rsvpDeadline', v)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextField
                id="rsvp-accept"
                label="Accept Option"
                value={formState.rsvpAcceptLabel}
                maxLength={32}
                placeholder="Joyfully accepts"
                onChange={(v) => updateFormField('rsvpAcceptLabel', v)}
              />
              <TextField
                id="rsvp-decline"
                label="Decline Option"
                value={formState.rsvpDeclineLabel}
                maxLength={32}
                placeholder="Regretfully declines"
                onChange={(v) => updateFormField('rsvpDeclineLabel', v)}
              />
            </div>

            <TextField
              id="rsvp-note"
              label="Optional Write-In Line"
              value={formState.rsvpNoteLabel}
              maxLength={48}
              placeholder="Leave blank to hide"
              onChange={(v) => updateFormField('rsvpNoteLabel', v)}
            />
          </section>
        </>
      ) : null}

      <div className="border-t border-slate-100" />

      {/* Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            {themeSectionNumber}. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Cardstock Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 80–110 lb (216–300 gsm) matte cotton cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; or &ldquo;Shrink to Fit&rdquo; in your PDF viewer so
          5 × 7 in invitations and 36 pt margins stay exact for standard A7 envelopes.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Clean 2-Up Card Trimming
          </strong>
          Use a guillotine or rotary paper trimmer along the exterior hairline crop marks to cut
          crisp 5 × 7 in invitations and matching 5 × 3.5 in RSVP cards.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Fine Vector Line Fidelity
          </strong>
          Every botanical petal vein, leafy vine, and serif letter exports as scalable vector
          paths so delicate ink details print sharply at any DPI.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Floral Wedding Invitation Maker"
      toolSubtitle="Customize couple names, event details, layouts & floral styles"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <InvitationCanvas
          formState={formState}
          paper={paper}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}

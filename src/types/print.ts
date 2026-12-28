export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId =
  | 'ink-saver'
  | 'dusty-blue'
  | 'sage-botanical'
  | 'warm-champagne';

export type InvitationLayoutMode = 'full-page' | 'two-up';

export interface InvitationFormState extends Record<string, unknown> {
  hostLine1: string;
  hostLine2: string;
  partnerOne: string;
  conjunction: string;
  partnerTwo: string;
  inviteLine1: string;
  inviteLine2: string;
  eventDate: string;
  eventTime: string;
  venueLine1: string;
  venueLine2: string;
  receptionNote: string;
  layoutMode: InvitationLayoutMode;
  showCropMarks: boolean;
  includeRsvpPage: boolean;
  rsvpHeading: string;
  rsvpSubheading: string;
  rsvpDeadline: string;
  rsvpAcceptLabel: string;
  rsvpDeclineLabel: string;
  rsvpNoteLabel: string;
  paperSize: PaperSize;
  themeId: ThemeId;
}

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
  requestId?: string;
}

export interface ExportPayload extends ExportMeta {
  requestId: string;
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  requestId: string;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export type ExportCompleteStatus = 'success' | 'error' | 'cancelled';

export interface ExportCompleteEvent {
  requestId?: string;
  status: ExportCompleteStatus;
  message?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}

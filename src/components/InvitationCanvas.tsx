import React from 'react';
import type {
  HostTier,
  InvitationFormState,
  PaperConfig,
  ThemeId,
  ThemeOption,
} from '../types/print';
import {
  LandscapeRsvpWreath,
  PortraitFloralWreath,
  type BotanicalInkColors,
} from './BotanicalMotifs';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp monochrome charcoal botanical ink on white',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#27272A]', 'bg-[#71717A]'],
  },
  {
    id: 'dusty-blue',
    name: 'Dusty Blue',
    description: 'Timeless periwinkle-blue floral ink on crisp white',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#5470A3]', 'bg-[#8FA6CE]'],
  },
  {
    id: 'sage-botanical',
    name: 'Sage Botanical',
    description: 'Garden sage & olive-moss ink on warm alabaster',
    isPro: true,
    swatchClasses: ['bg-[#FAFBF8]', 'bg-[#466350]', 'bg-[#8AA692]'],
  },
  {
    id: 'warm-champagne',
    name: 'Warm Champagne',
    description: 'Antique champagne gold & espresso ink on soft cream',
    isPro: true,
    swatchClasses: ['bg-[#FBF8F3]', 'bg-[#7A5E3B]', 'bg-[#B99E76]'],
  },
];

interface InvitationPalette {
  pageFill: string;
  inkPrimary: string;
  inkFloral: string;
  inkSoft: string;
  inkMuted: string;
  ruleStroke: string;
}

const THEME_PALETTES: Record<ThemeId, InvitationPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    inkPrimary: '#18181B',
    inkFloral: '#27272A',
    inkSoft: '#6B7280',
    inkMuted: '#52525B',
    ruleStroke: '#3F3F46',
  },
  'dusty-blue': {
    pageFill: '#FFFFFF',
    inkPrimary: '#4F6C9E',
    inkFloral: '#5976A8',
    inkSoft: '#88A0C7',
    inkMuted: '#637EAD',
    ruleStroke: '#6D87B5',
  },
  'sage-botanical': {
    pageFill: '#FAFBF8',
    inkPrimary: '#3D5946',
    inkFloral: '#4E6E58',
    inkSoft: '#839E8A',
    inkMuted: '#597863',
    ruleStroke: '#6C8A75',
  },
  'warm-champagne': {
    pageFill: '#FBF8F3',
    inkPrimary: '#6D5336',
    inkFloral: '#8A6D48',
    inkSoft: '#B39873',
    inkMuted: '#7E6445',
    ruleStroke: '#9E825C',
  },
};

const SERIF_FONT = '"Times", Georgia, serif';
const WATERMARK_FONT = '"Helvetica", Arial, sans-serif';
const CROP_MARK_COLOR = '#94A3B8';

function getNameFontSize(name: string): number {
  const len = name.trim().length;
  if (len <= 9) return 31;
  if (len <= 12) return 26.5;
  if (len <= 15) return 22.5;
  if (len <= 19) return 18.5;
  return 16;
}

function getDateFontSize(dateText: string): number {
  const len = dateText.trim().length;
  if (len <= 20) return 16.5;
  if (len <= 26) return 14;
  return 12;
}

function getDetailFontSize(detailText: string): number {
  const len = detailText.trim().length;
  if (len <= 30) return 9.6;
  if (len <= 38) return 8.6;
  return 7.8;
}

/**
 * Exterior-only hairline crop marks around a rectangle [x, y, w, h].
 */
function RectCropMarks({
  x,
  y,
  w,
  h,
  offset = 5,
  length = 12,
  omitTop = false,
  omitBottom = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  offset?: number;
  length?: number;
  omitTop?: boolean;
  omitBottom?: boolean;
}) {
  const x2 = x + w;
  const y2 = y + h;

  return (
    <g stroke={CROP_MARK_COLOR} strokeWidth={0.55} strokeLinecap="butt">
      {/* Top horizontal ticks (left & right outside) */}
      <line x1={x - offset - length} y1={y} x2={x - offset} y2={y} />
      <line x1={x2 + offset} y1={y} x2={x2 + offset + length} y2={y} />
      {/* Bottom horizontal ticks (left & right outside) */}
      <line x1={x - offset - length} y1={y2} x2={x - offset} y2={y2} />
      <line x1={x2 + offset} y1={y2} x2={x2 + offset + length} y2={y2} />

      {/* Top vertical ticks */}
      {!omitTop ? (
        <>
          <line x1={x} y1={y - offset - length} x2={x} y2={y - offset} />
          <line x1={x2} y1={y - offset - length} x2={x2} y2={y - offset} />
        </>
      ) : null}

      {/* Bottom vertical ticks */}
      {!omitBottom ? (
        <>
          <line x1={x} y1={y2 + offset} x2={x} y2={y2 + offset + length} />
          <line x1={x2} y1={y2 + offset} x2={x2} y2={y2 + offset + length} />
        </>
      ) : null}
    </g>
  );
}

/**
 * Canonical 500 x 700 floral wedding invitation artwork + typography.
 */
function InvitationCardContent({
  data,
  palette,
}: {
  data: InvitationFormState;
  palette: InvitationPalette;
}) {
  const botanicalColors: BotanicalInkColors = {
    paperFill: palette.pageFill,
    ink: palette.inkFloral,
    softInk: palette.inkSoft,
  };

  const cx = 250;
  const host1 = data.hostLine1.trim().toUpperCase();
  const host2 = data.hostLine2.trim().toUpperCase();
  const p1 = data.partnerOne.trim().toUpperCase();
  const conj = data.conjunction.trim();
  const p2 = data.partnerTwo.trim().toUpperCase();
  const inv1 = data.inviteLine1.trim();
  const inv2 = data.inviteLine2.trim();
  const dateStr = data.eventDate.trim().toUpperCase();
  const timeStr = data.eventTime.trim().toUpperCase();
  const venue1 = data.venueLine1.trim().toUpperCase();
  const venue2 = data.venueLine2.trim().toUpperCase();
  const reception = data.receptionNote.trim();

  const conjHalfGap = Math.max(26, Math.min(54, conj.length * 6.5 + 16));
  const detailLines = [timeStr, venue1, venue2].filter(Boolean);

  return (
    <g>
      <PortraitFloralWreath colors={botanicalColors} />

      {/* Host preamble */}
      {host1 ? (
        <text
          x={cx}
          y={host2 ? 166 : 176}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={10.2}
          fontWeight={400}
          letterSpacing={2.1}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {host1}
        </text>
      ) : null}
      {host2 ? (
        <text
          x={cx}
          y={184}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={10.2}
          fontWeight={400}
          letterSpacing={2.1}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {host2}
        </text>
      ) : null}

      {/* Partner 1 */}
      {p1 ? (
        <text
          x={cx}
          y={250}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={getNameFontSize(p1)}
          fontWeight={400}
          letterSpacing={3.6}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {p1}
        </text>
      ) : null}

      {/* Flanking hairline rules + italic conjunction */}
      {conj ? (
        <g>
          <line
            x1={160}
            y1={282}
            x2={cx - conjHalfGap}
            y2={282}
            stroke={palette.ruleStroke}
            strokeWidth={0.9}
          />
          <text
            x={cx}
            y={287}
            fill={palette.inkPrimary}
            fontFamily={SERIF_FONT}
            fontSize={18.5}
            fontStyle="italic"
            fontWeight={400}
            letterSpacing={1.1}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {conj}
          </text>
          <line
            x1={cx + conjHalfGap}
            y1={282}
            x2={340}
            y2={282}
            stroke={palette.ruleStroke}
            strokeWidth={0.9}
          />
        </g>
      ) : null}

      {/* Partner 2 */}
      {p2 ? (
        <text
          x={cx}
          y={338}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={getNameFontSize(p2)}
          fontWeight={400}
          letterSpacing={3.6}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {p2}
        </text>
      ) : null}

      {/* Invitation wording */}
      {inv1 ? (
        <text
          x={cx}
          y={inv2 ? 388 : 396}
          fill={palette.inkMuted}
          fontFamily={SERIF_FONT}
          fontSize={13.2}
          fontStyle="italic"
          fontWeight={400}
          letterSpacing={0.65}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {inv1}
        </text>
      ) : null}
      {inv2 ? (
        <text
          x={cx}
          y={407}
          fill={palette.inkMuted}
          fontFamily={SERIF_FONT}
          fontSize={13.2}
          fontStyle="italic"
          fontWeight={400}
          letterSpacing={0.65}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {inv2}
        </text>
      ) : null}

      {/* Wedding date */}
      {dateStr ? (
        <text
          x={cx}
          y={446}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={getDateFontSize(dateStr)}
          fontWeight={400}
          letterSpacing={2.1}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {dateStr}
        </text>
      ) : null}

      {/* Ceremony time & venue lines */}
      {detailLines.map((line, index) => (
        <text
          key={index}
          x={cx}
          y={476 + index * 18}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={getDetailFontSize(line)}
          fontWeight={400}
          letterSpacing={1.65}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {line}
        </text>
      ))}

      {/* Reception note */}
      {reception ? (
        <text
          x={cx}
          y={556}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={20.5}
          fontStyle="italic"
          fontWeight={400}
          letterSpacing={0.5}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {reception}
        </text>
      ) : null}
    </g>
  );
}

/**
 * Full-page upright 500 x 700 matching RSVP card content.
 */
function PortraitRsvpCardContent({
  data,
  palette,
}: {
  data: InvitationFormState;
  palette: InvitationPalette;
}) {
  const botanicalColors: BotanicalInkColors = {
    paperFill: palette.pageFill,
    ink: palette.inkFloral,
    softInk: palette.inkSoft,
  };

  const cx = 250;
  const heading = data.rsvpHeading.trim().toUpperCase() || 'R.S.V.P.';
  const subheading = data.rsvpSubheading.trim();
  const deadline = data.rsvpDeadline.trim().toUpperCase();
  const acceptLabel = data.rsvpAcceptLabel.trim() || 'Joyfully accepts';
  const declineLabel = data.rsvpDeclineLabel.trim() || 'Regretfully declines';
  const noteLabel = data.rsvpNoteLabel.trim();

  const p1 = data.partnerOne.trim().toUpperCase();
  const p2 = data.partnerTwo.trim().toUpperCase();
  const coupleLine = p1 && p2 ? `${p1}  &  ${p2}` : p1 || p2;

  return (
    <g>
      <PortraitFloralWreath colors={botanicalColors} />

      {/* Couple reference line */}
      {coupleLine ? (
        <text
          x={cx}
          y={178}
          fill={palette.inkMuted}
          fontFamily={SERIF_FONT}
          fontSize={9.5}
          letterSpacing={2.2}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {coupleLine}
        </text>
      ) : null}

      {/* RSVP Heading */}
      <text
        x={cx}
        y={230}
        fill={palette.inkPrimary}
        fontFamily={SERIF_FONT}
        fontSize={28}
        fontWeight={400}
        letterSpacing={4.5}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {heading}
      </text>

      {/* Delicate center divider */}
      <line
        x1={196}
        y1={248}
        x2={304}
        y2={248}
        stroke={palette.ruleStroke}
        strokeWidth={0.75}
      />

      {/* Reply-by prompt */}
      {subheading ? (
        <text
          x={cx}
          y={278}
          fill={palette.inkMuted}
          fontFamily={SERIF_FONT}
          fontSize={12.8}
          fontStyle="italic"
          letterSpacing={0.6}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {subheading}
        </text>
      ) : null}
      {deadline ? (
        <text
          x={cx}
          y={300}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={12.5}
          letterSpacing={2.1}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {deadline}
        </text>
      ) : null}

      {/* Guest Name write-in line */}
      <text
        x={142}
        y={360}
        fill={palette.inkPrimary}
        fontFamily={SERIF_FONT}
        fontSize={12.5}
        fontStyle="italic"
        dominantBaseline="alphabetic"
      >
        M
      </text>
      <line
        x1={158}
        y1={361}
        x2={358}
        y2={361}
        stroke={palette.ruleStroke}
        strokeWidth={0.75}
      />
      <line
        x1={142}
        y1={392}
        x2={358}
        y2={392}
        stroke={palette.ruleStroke}
        strokeWidth={0.75}
      />

      {/* Attendance Checkboxes */}
      <g>
        <rect
          x={160}
          y={424}
          width={11}
          height={11}
          fill="none"
          stroke={palette.inkPrimary}
          strokeWidth={0.9}
        />
        <text
          x={182}
          y={433.5}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={12.5}
          fontStyle="italic"
          letterSpacing={0.5}
          dominantBaseline="alphabetic"
        >
          {acceptLabel}
        </text>

        <rect
          x={160}
          y={452}
          width={11}
          height={11}
          fill="none"
          stroke={palette.inkPrimary}
          strokeWidth={0.9}
        />
        <text
          x={182}
          y={461.5}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={12.5}
          fontStyle="italic"
          letterSpacing={0.5}
          dominantBaseline="alphabetic"
        >
          {declineLabel}
        </text>
      </g>

      {/* Optional dietary / song note */}
      {noteLabel ? (
        <g>
          <text
            x={cx}
            y={508}
            fill={palette.inkMuted}
            fontFamily={SERIF_FONT}
            fontSize={10.5}
            fontStyle="italic"
            letterSpacing={0.5}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {noteLabel}
          </text>
          <line
            x1={148}
            y1={536}
            x2={352}
            y2={536}
            stroke={palette.ruleStroke}
            strokeWidth={0.75}
          />
        </g>
      ) : null}
    </g>
  );
}

/**
 * Landscape 500 x 350 (5 x 3.5 in) matching RSVP card content for 2-Up mode.
 */
function LandscapeRsvpCardContent({
  data,
  palette,
}: {
  data: InvitationFormState;
  palette: InvitationPalette;
}) {
  const botanicalColors: BotanicalInkColors = {
    paperFill: palette.pageFill,
    ink: palette.inkFloral,
    softInk: palette.inkSoft,
  };

  const cx = 250;
  const heading = data.rsvpHeading.trim().toUpperCase() || 'R.S.V.P.';
  const subheading = data.rsvpSubheading.trim();
  const deadline = data.rsvpDeadline.trim().toUpperCase();
  const acceptLabel = data.rsvpAcceptLabel.trim() || 'Joyfully accepts';
  const declineLabel = data.rsvpDeclineLabel.trim() || 'Regretfully declines';
  const noteLabel = data.rsvpNoteLabel.trim();

  return (
    <g>
      <LandscapeRsvpWreath colors={botanicalColors} />

      <text
        x={cx}
        y={104}
        fill={palette.inkPrimary}
        fontFamily={SERIF_FONT}
        fontSize={22}
        fontWeight={400}
        letterSpacing={4.0}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {heading}
      </text>

      {subheading || deadline ? (
        <text
          x={cx}
          y={128}
          fill={palette.inkMuted}
          fontFamily={SERIF_FONT}
          fontSize={10.8}
          fontStyle="italic"
          letterSpacing={0.5}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {[subheading, deadline].filter(Boolean).join('  ·  ')}
        </text>
      ) : null}

      {/* Guest Name write-in line */}
      <text
        x={106}
        y={168}
        fill={palette.inkPrimary}
        fontFamily={SERIF_FONT}
        fontSize={11.5}
        fontStyle="italic"
        dominantBaseline="alphabetic"
      >
        M
      </text>
      <line
        x1={122}
        y1={169}
        x2={394}
        y2={169}
        stroke={palette.ruleStroke}
        strokeWidth={0.75}
      />

      {/* Side-by-side attendance options */}
      <g>
        <rect
          x={110}
          y={192}
          width={9.5}
          height={9.5}
          fill="none"
          stroke={palette.inkPrimary}
          strokeWidth={0.85}
        />
        <text
          x={127}
          y={200.5}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={11}
          fontStyle="italic"
          letterSpacing={0.4}
          dominantBaseline="alphabetic"
        >
          {acceptLabel}
        </text>

        <rect
          x={262}
          y={192}
          width={9.5}
          height={9.5}
          fill="none"
          stroke={palette.inkPrimary}
          strokeWidth={0.85}
        />
        <text
          x={279}
          y={200.5}
          fill={palette.inkPrimary}
          fontFamily={SERIF_FONT}
          fontSize={11}
          fontStyle="italic"
          letterSpacing={0.4}
          dominantBaseline="alphabetic"
        >
          {declineLabel}
        </text>
      </g>

      {/* Optional note line */}
      {noteLabel ? (
        <g>
          <text
            x={106}
            y={242}
            fill={palette.inkMuted}
            fontFamily={SERIF_FONT}
            fontSize={9.6}
            fontStyle="italic"
            dominantBaseline="alphabetic"
          >
            {noteLabel}
          </text>
          <line
            x1={106}
            y1={263}
            x2={394}
            y2={263}
            stroke={palette.ruleStroke}
            strokeWidth={0.7}
          />
        </g>
      ) : null}
    </g>
  );
}

export interface InvitationCanvasProps {
  formState: InvitationFormState;
  paper: PaperConfig;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function InvitationCanvas({
  formState,
  paper,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: InvitationCanvasProps) {
  const palette = THEME_PALETTES[formState.themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === formState.themeId) ?? THEME_OPTIONS[0];
  // Conditional watermark rule: ONLY render on Free themes when hostTier !== 'pro'.
  // NEVER render on any Pro theme regardless of tier.
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const centerX = widthPt / 2;
  const isTwoUp = formState.layoutMode === 'two-up';
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Full-page safe area scaling for canonical 500 x 700 card
  const safeW = widthPt - marginPt * 2;
  const safeH = heightPt - marginPt * 2 - (showFreeWatermark ? 14 : 0);
  const fullPageScale = Math.min(safeW / 500, safeH / 700);
  const fullPageDrawW = 500 * fullPageScale;
  const fullPageDrawH = 700 * fullPageScale;
  const fullPageX = (widthPt - fullPageDrawW) / 2;
  const fullPageY = marginPt + (safeH - fullPageDrawH) / 2;

  // 2-Up 5 x 7 in (360 x 504 pt) rotated horizontally (504 w x 360 h) stacked vertically
  const cardSlotW = 504; // 7 in
  const cardSlotH = 360; // 5 in
  const twoUpX = (widthPt - cardSlotW) / 2;
  const twoUpGap = paper.id === 'a4' ? 18 : 0;
  const twoUpTotalH = cardSlotH * 2 + twoUpGap;
  const twoUpTopY = (heightPt - twoUpTotalH) / 2;
  const twoUpCard2Y = twoUpTopY + cardSlotH + twoUpGap;
  const twoUpCardScale = 0.72; // 500 * 0.72 = 360pt, 700 * 0.72 = 504pt

  // 2-Up 5 x 3.5 in (360 x 252 pt) upright RSVP cards stacked vertically
  const rsvpSlotW = 360; // 5 in
  const rsvpSlotH = 252; // 3.5 in
  const rsvpGap = 36;
  const rsvpX = (widthPt - rsvpSlotW) / 2;
  const rsvpTopY = (heightPt - (rsvpSlotH * 2 + rsvpGap)) / 2;
  const rsvpCard2Y = rsvpTopY + rsvpSlotH + rsvpGap;

  const watermarkY = heightPt - 13;

  const coupleAriaLabel = [formState.partnerOne.trim(), formState.partnerTwo.trim()]
    .filter(Boolean)
    .join(' & ');

  return (
    <>
      {/* Page 1: Floral Wedding Invitation */}
      <div
        key={`${paper.id}-page-1-${formState.layoutMode}`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
      >
        <svg
          ref={(el) => onRegisterSvg(0, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label={`Floral Wedding Invitation${coupleAriaLabel ? ` for ${coupleAriaLabel}` : ''} - Page 1`}
        >
          {/* Sheet base background */}
          <rect
            x={0}
            y={0}
            width={widthPt}
            height={heightPt}
            fill={isTwoUp ? '#FFFFFF' : palette.pageFill}
          />

          {isTwoUp ? (
            <g>
              {/* Card 1 (top 5 x 7 in rotated horizontally) */}
              <rect
                x={twoUpX}
                y={twoUpTopY}
                width={cardSlotW}
                height={cardSlotH}
                fill={palette.pageFill}
              />
              <g
                transform={`translate(${twoUpX} ${twoUpTopY + cardSlotH}) rotate(-90) scale(${twoUpCardScale})`}
              >
                <InvitationCardContent data={formState} palette={palette} />
              </g>

              {/* Card 2 (bottom 5 x 7 in rotated horizontally) */}
              <rect
                x={twoUpX}
                y={twoUpCard2Y}
                width={cardSlotW}
                height={cardSlotH}
                fill={palette.pageFill}
              />
              <g
                transform={`translate(${twoUpX} ${twoUpCard2Y + cardSlotH}) rotate(-90) scale(${twoUpCardScale})`}
              >
                <InvitationCardContent data={formState} palette={palette} />
              </g>

              {/* Optional exterior crop marks */}
              {formState.showCropMarks ? (
                <g>
                  <RectCropMarks
                    x={twoUpX}
                    y={twoUpTopY}
                    w={cardSlotW}
                    h={cardSlotH}
                    omitBottom={twoUpGap === 0}
                  />
                  <RectCropMarks
                    x={twoUpX}
                    y={twoUpCard2Y}
                    w={cardSlotW}
                    h={cardSlotH}
                    omitTop={twoUpGap === 0}
                  />
                </g>
              ) : null}
            </g>
          ) : (
            <g transform={`translate(${fullPageX} ${fullPageY}) scale(${fullPageScale})`}>
              <InvitationCardContent data={formState} palette={palette} />
            </g>
          )}

          {/* Conditional centered footer watermark (Free theme + non-Pro host only) */}
          {showFreeWatermark ? (
            <text
              x={centerX}
              y={watermarkY}
              fill="#9CA3AF"
              fontFamily={WATERMARK_FONT}
              fontSize={7.5}
              fontWeight={400}
              letterSpacing={0.45}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              PrintReadyTool.com
            </text>
          ) : null}
        </svg>
      </div>

      {/* Page 2 (Optional): Matching Botanical RSVP Card */}
      {formState.includeRsvpPage ? (
        <div
          key={`${paper.id}-page-2-${formState.layoutMode}`}
          className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
        >
          <svg
            ref={(el) => onRegisterSvg(1, el)}
            xmlns="http://www.w3.org/2000/svg"
            width={widthPt}
            height={heightPt}
            viewBox={`0 0 ${widthPt} ${heightPt}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto block"
            role="img"
            aria-label={`Matching Botanical RSVP Card${coupleAriaLabel ? ` for ${coupleAriaLabel}` : ''} - Page 2`}
          >
            <rect
              x={0}
              y={0}
              width={widthPt}
              height={heightPt}
              fill={isTwoUp ? '#FFFFFF' : palette.pageFill}
            />

            {isTwoUp ? (
              <g>
                {/* Top 5 x 3.5 in upright RSVP card */}
                <rect
                  x={rsvpX}
                  y={rsvpTopY}
                  width={rsvpSlotW}
                  height={rsvpSlotH}
                  fill={palette.pageFill}
                />
                <g transform={`translate(${rsvpX} ${rsvpTopY}) scale(${twoUpCardScale})`}>
                  <LandscapeRsvpCardContent data={formState} palette={palette} />
                </g>

                {/* Bottom 5 x 3.5 in upright RSVP card */}
                <rect
                  x={rsvpX}
                  y={rsvpCard2Y}
                  width={rsvpSlotW}
                  height={rsvpSlotH}
                  fill={palette.pageFill}
                />
                <g transform={`translate(${rsvpX} ${rsvpCard2Y}) scale(${twoUpCardScale})`}>
                  <LandscapeRsvpCardContent data={formState} palette={palette} />
                </g>

                {formState.showCropMarks ? (
                  <g>
                    <RectCropMarks
                      x={rsvpX}
                      y={rsvpTopY}
                      w={rsvpSlotW}
                      h={rsvpSlotH}
                    />
                    <RectCropMarks
                      x={rsvpX}
                      y={rsvpCard2Y}
                      w={rsvpSlotW}
                      h={rsvpSlotH}
                    />
                  </g>
                ) : null}
              </g>
            ) : (
              <g transform={`translate(${fullPageX} ${fullPageY}) scale(${fullPageScale})`}>
                <PortraitRsvpCardContent data={formState} palette={palette} />
              </g>
            )}

            {showFreeWatermark ? (
              <text
                x={centerX}
                y={watermarkY}
                fill="#9CA3AF"
                fontFamily={WATERMARK_FONT}
                fontSize={7.5}
                fontWeight={400}
                letterSpacing={0.45}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                PrintReadyTool.com
              </text>
            ) : null}
          </svg>
        </div>
      ) : null}
    </>
  );
}

import React from 'react';

export interface BotanicalInkColors {
  paperFill: string;
  ink: string;
  softInk: string;
}

interface MotifProps {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  colors: BotanicalInkColors;
}

/**
 * Open 5-petal wild anemone / dog-rose blossom with ruffled petal contours,
 * delicate radiating base veining, and a stippled stamen center.
 */
function WildAnemone({ x, y, scale = 1, rotate = 0, colors }: MotifProps) {
  const { paperFill, ink, softInk } = colors;
  const petalAngles = [-88, -16, 56, 128, 200];

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {petalAngles.map((angle, idx) => (
        <g key={idx} transform={`rotate(${angle})`}>
          <path
            d="M 0,0 C -11,-8 -21,-22 -17,-34 C -13,-42 -5,-41 -1,-44 C 4,-46 13,-43 17,-35 C 21,-24 12,-9 0,0 Z"
            fill={paperFill}
            stroke={ink}
            strokeWidth={1.05}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle inner petal contour fold */}
          <path
            d="M -11,-34 C -5,-38 4,-38 11,-33"
            fill="none"
            stroke={softInk}
            strokeWidth={0.5}
            strokeLinecap="round"
          />
          {/* Radiating base veins */}
          <path
            d="M -2,-6 C -5,-14 -7,-22 -6,-29 M 0,-6 C 0,-15 1,-24 0,-32 M 2,-6 C 6,-14 8,-21 7,-28"
            fill="none"
            stroke={softInk}
            strokeWidth={0.52}
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Stippled stamen crown & center */}
      <circle cx={0} cy={0} r={8.5} fill={paperFill} stroke={ink} strokeWidth={0.85} />
      <circle cx={0} cy={0} r={4.2} fill={paperFill} stroke={ink} strokeWidth={0.75} />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const r1 = 4.6;
        const r2 = idx % 2 === 0 ? 12.2 : 10.2;
        return (
          <g key={deg}>
            <line
              x1={Math.cos(rad) * r1}
              y1={Math.sin(rad) * r1}
              x2={Math.cos(rad) * r2}
              y2={Math.sin(rad) * r2}
              stroke={ink}
              strokeWidth={0.55}
              strokeLinecap="round"
            />
            <circle
              cx={Math.cos(rad) * (r2 + 0.9)}
              cy={Math.sin(rad) * (r2 + 0.9)}
              r={idx % 2 === 0 ? 1.15 : 0.9}
              fill={ink}
            />
          </g>
        );
      })}
      {/* Tiny center stipple dots */}
      <circle cx={-1.6} cy={-1.2} r={0.8} fill={ink} />
      <circle cx={1.8} cy={-0.8} r={0.8} fill={ink} />
      <circle cx={0.1} cy={1.8} r={0.8} fill={ink} />
      <circle cx={0} cy={-0.1} r={0.7} fill={ink} />
    </g>
  );
}

/**
 * Airy 6-petal botanical lily with pointed overlapping petals,
 * central rib veins, and arched stamen filaments.
 */
function BotanicalLily({ x, y, scale = 1, rotate = 0, colors }: MotifProps) {
  const { paperFill, ink, softInk } = colors;
  const backAngles = [30, 150, 270];
  const frontAngles = [-30, 90, 210];

  const renderPetal = (angle: number, length: number, width: number, key: string) => (
    <g key={key} transform={`rotate(${angle})`}>
      <path
        d={`M 0,0 C ${-width},${-length * 0.32} ${-width * 0.92},${-length * 0.78} 0,${-length} C ${width * 0.92},${-length * 0.78} ${width},${-length * 0.32} 0,0 Z`}
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.0}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M 0,-3 C ${width * 0.08},${-length * 0.35} ${-width * 0.05},${-length * 0.68} 0,${-length * 0.86}`}
        fill="none"
        stroke={softInk}
        strokeWidth={0.55}
        strokeLinecap="round"
      />
      <path
        d={`M -1.5,-5 C ${-width * 0.35},${-length * 0.25} ${-width * 0.42},${-length * 0.52} ${-width * 0.25},${-length * 0.68} M 1.5,-5 C ${width * 0.35},${-length * 0.25} ${width * 0.42},${-length * 0.52} ${width * 0.25},${-length * 0.68}`}
        fill="none"
        stroke={softInk}
        strokeWidth={0.45}
        strokeLinecap="round"
      />
    </g>
  );

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {backAngles.map((a) => renderPetal(a, 37, 11.5, `b-${a}`))}
      {frontAngles.map((a) => renderPetal(a, 40, 13, `f-${a}`))}
      {/* Arched lily stamens */}
      <path
        d="M 0,0 C -4,-9 -10,-15 -16,-16 M 0,0 C 4,-10 11,-14 17,-12 M 0,0 C -2,-11 2,-18 5,-23 M 0,0 C 6,5 12,11 14,17 M 0,0 C -7,6 -13,10 -16,14"
        fill="none"
        stroke={ink}
        strokeWidth={0.65}
        strokeLinecap="round"
      />
      <ellipse cx={-16.5} cy={-16} rx={2.1} ry={1.1} transform="rotate(-25 -16.5 -16)" fill={ink} />
      <ellipse cx={17.5} cy={-12} rx={2.1} ry={1.1} transform="rotate(18 17.5 -12)" fill={ink} />
      <ellipse cx={5.5} cy={-23.5} rx={2.0} ry={1.0} transform="rotate(-70 5.5 -23.5)" fill={ink} />
      <ellipse cx={14.5} cy={17.5} rx={2.0} ry={1.0} transform="rotate(50 14.5 17.5)" fill={ink} />
      <ellipse cx={-16.5} cy={14.5} rx={1.9} ry={1.0} transform="rotate(-40 -16.5 14.5)" fill={ink} />
      <circle cx={0} cy={0} r={2.4} fill={ink} />
    </g>
  );
}

/**
 * Lush side-facing ruffled peony / poppy blossom (top-right and top-center hero motif).
 */
function SidePeonyBlossom({ x, y, scale = 1, rotate = 0, colors }: MotifProps) {
  const { paperFill, ink, softInk } = colors;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Back upper ruffled petals */}
      <path
        d="M -6,8 C -26,-2 -34,-24 -22,-36 C -14,-44 -2,-36 4,-22 C 8,-10 4,4 -6,8 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.05}
        strokeLinejoin="round"
      />
      <path
        d="M 4,6 C 14,-16 32,-26 38,-14 C 42,-4 32,12 14,16 C 8,17 2,13 4,6 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.05}
        strokeLinejoin="round"
      />
      {/* Central tall ruffled petal */}
      <path
        d="M -2,10 C -14,-8 -12,-34 4,-44 C 14,-49 26,-40 28,-25 C 30,-10 16,6 -2,10 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      {/* Delicate radiating hatch lines on central petal */}
      <path
        d="M 2,6 C -2,-10 0,-25 6,-36 M 5,6 C 6,-9 11,-23 17,-33 M 8,5 C 14,-7 19,-18 23,-26 M -2,5 C -7,-7 -8,-20 -3,-31"
        fill="none"
        stroke={softInk}
        strokeWidth={0.55}
        strokeLinecap="round"
      />
      {/* Foreground cupped outer petals */}
      <path
        d="M -28,4 C -36,16 -24,30 -8,28 C 4,26 12,18 6,8 C -4,4 -18,-2 -28,4 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      <path
        d="M 2,10 C 16,6 34,12 34,24 C 34,34 18,40 4,34 C -4,30 -4,16 2,10 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      {/* Fine petal shading lines on lower petals */}
      <path
        d="M -2,14 C -10,16 -18,19 -24,18 M -1,17 C -8,21 -15,24 -20,24 M 4,15 C 13,16 22,19 28,22 M 3,19 C 11,23 19,27 25,28"
        fill="none"
        stroke={softInk}
        strokeWidth={0.52}
        strokeLinecap="round"
      />
      {/* Calyx / throat stamen tuft */}
      <path
        d="M -2,9 C -5,2 -9,-2 -12,-4 M 0,9 C -1,1 0,-5 1,-9 M 2,9 C 5,3 10,-1 13,-3"
        fill="none"
        stroke={ink}
        strokeWidth={0.7}
        strokeLinecap="round"
      />
      <circle cx={-12} cy={-4} r={1.1} fill={ink} />
      <circle cx={1} cy={-9.5} r={1.15} fill={ink} />
      <circle cx={13} cy={-3} r={1.1} fill={ink} />
      <ellipse cx={0} cy={10} rx={4.2} ry={2.6} fill={ink} />
    </g>
  );
}

/**
 * Delicate half-open cupped side blossom (upper-right & lower-right edge accent).
 */
function CuppedBlossom({ x, y, scale = 1, rotate = 0, colors }: MotifProps) {
  const { paperFill, ink, softInk } = colors;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Back inner petal */}
      <path
        d="M -8,14 C -18,-6 -8,-28 8,-30 C 20,-31 28,-16 18,4 C 12,14 0,18 -8,14 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.0}
      />
      {/* Left cupped wing petal */}
      <path
        d="M -2,16 C -22,10 -32,-8 -22,-22 C -14,-32 -2,-20 0,-2 C 2,8 2,14 -2,16 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.05}
      />
      {/* Front overlapping petal */}
      <path
        d="M -14,16 C -6,26 16,26 24,12 C 30,2 24,-12 12,-14 C 2,-16 -10,-4 -14,16 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.05}
      />
      {/* Fine engraved base shading */}
      <path
        d="M 2,19 C 0,9 2,-2 6,-10 M 6,19 C 8,10 12,0 16,-7 M -2,18 C -7,10 -12,1 -16,-8 M -5,16 C -13,9 -20,2 -22,-6"
        fill="none"
        stroke={softInk}
        strokeWidth={0.55}
        strokeLinecap="round"
      />
      {/* Small calyx base */}
      <path
        d="M -4,21 C 0,25 4,25 8,21"
        fill="none"
        stroke={ink}
        strokeWidth={1.1}
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Charming coiled spiral garden rose with sepals (mid-left edge motif).
 */
function SpiralRose({ x, y, scale = 1, rotate = 0, colors }: MotifProps) {
  const { paperFill, ink, softInk } = colors;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Outer petals */}
      <path
        d="M -18,4 C -24,-10 -12,-24 4,-22 C 18,-20 26,-6 20,10 C 14,22 -6,24 -16,14 C -20,10 -19,6 -18,4 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.05}
      />
      {/* Secondary cupped petal rims */}
      <path
        d="M -16,0 C -14,-14 2,-20 14,-12 C 20,-7 20,6 12,14 C 4,20 -10,18 -15,10"
        fill="none"
        stroke={ink}
        strokeWidth={0.95}
        strokeLinecap="round"
      />
      <path
        d="M -10,-3 C -7,-12 5,-14 11,-7 C 15,-2 13,7 6,10 C -2,13 -9,9 -10,2"
        fill="none"
        stroke={ink}
        strokeWidth={0.85}
        strokeLinecap="round"
      />
      {/* Inner tight spiral */}
      <path
        d="M -4,-2 C -2,-7 5,-7 6,-2 C 7,2 3,6 -2,5 C -5,4 -6,0 -3,-2 C -1,-4 2,-3 2,-1 C 2,1 0,2 -1,1"
        fill="none"
        stroke={ink}
        strokeWidth={0.8}
        strokeLinecap="round"
      />
      {/* Subtle shading ticks */}
      <path
        d="M -13,9 C -9,13 -4,15 1,15 M 14,-2 C 15,3 13,8 9,11"
        fill="none"
        stroke={softInk}
        strokeWidth={0.5}
        strokeLinecap="round"
      />
      {/* Small bottom sepal leaves */}
      <path
        d="M -4,19 C -10,24 -15,24 -18,22 M 5,19 C 11,24 15,25 19,23"
        fill="none"
        stroke={ink}
        strokeWidth={0.9}
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Closed/semi-closed botanical tulip bud with layered petals and delicate vertical veins.
 */
function TulipBud({ x, y, scale = 1, rotate = 0, colors }: MotifProps) {
  const { paperFill, ink, softInk } = colors;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Left overlapping petal */}
      <path
        d="M 0,18 C -13,13 -16,-4 -8,-18 C -3,-14 0,-2 0,18 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.0}
      />
      {/* Right overlapping petal */}
      <path
        d="M 0,18 C 13,13 16,-4 8,-18 C 3,-14 0,-2 0,18 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.0}
      />
      {/* Center teardrop petal */}
      <path
        d="M 0,18 C -9,10 -9,-10 0,-22 C 9,-10 9,10 0,18 Z"
        fill={paperFill}
        stroke={ink}
        strokeWidth={1.05}
      />
      {/* Fine ribbing veins */}
      <path
        d="M 0,15 L 0,-16 M -3.5,14 C -5,4 -5,-6 -2,-13 M 3.5,14 C 5,4 5,-6 2,-13"
        fill="none"
        stroke={softInk}
        strokeWidth={0.5}
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Single slender botanical leaf with midrib vein.
 */
function SlenderLeaf({
  x,
  y,
  scale = 1,
  rotate = 0,
  filled = false,
  colors,
}: MotifProps & { filled?: boolean }) {
  const { paperFill, ink, softInk } = colors;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M 0,0 C -6,-8 -7,-22 0,-34 C 7,-22 6,-8 0,0 Z"
        fill={filled ? ink : paperFill}
        stroke={ink}
        strokeWidth={0.95}
        strokeLinejoin="round"
      />
      {!filled ? (
        <path
          d="M 0,-1 C -0.4,-11 0.4,-21 0,-29"
          fill="none"
          stroke={softInk}
          strokeWidth={0.55}
          strokeLinecap="round"
        />
      ) : null}
    </g>
  );
}

/**
 * Airy forked botanical berry / bud sprig (dainty filler accents along the wreath).
 */
function BerrySprig({ x, y, scale = 1, rotate = 0, colors }: MotifProps) {
  const { ink } = colors;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M 0,0 C 1,-12 -1,-24 0,-36 M 0,-10 C -6,-15 -11,-19 -14,-23 M 0,-15 C 6,-20 11,-24 13,-28 M 0,-24 C -5,-28 -8,-32 -10,-35 M 0,-26 C 5,-30 8,-33 9,-36"
        fill="none"
        stroke={ink}
        strokeWidth={0.75}
        strokeLinecap="round"
      />
      <circle cx={0} cy={-37} r={1.6} fill={ink} />
      <circle cx={-14.5} cy={-23.5} r={1.5} fill={ink} />
      <circle cx={13.5} cy={-28.5} r={1.5} fill={ink} />
      <circle cx={-10.5} cy={-35.5} r={1.35} fill={ink} />
      <circle cx={9.5} cy={-36.5} r={1.35} fill={ink} />
    </g>
  );
}

/**
 * Full-perimeter botanical wreath in canonical 500 x 700 portrait card coordinates,
 * faithfully echoing the organic line-art floral composition of the reference invitation.
 */
export function PortraitFloralWreath({ colors }: { colors: BotanicalInkColors }) {
  const { ink } = colors;

  return (
    <g>
      {/* Continuous graceful perimeter vines (drawn first so flowers layer cleanly in front) */}
      <g fill="none" stroke={ink} strokeWidth={1.05} strokeLinecap="round" strokeLinejoin="round">
        {/* Top vine sweeping left to right */}
        <path d="M 96,76 C 132,56 168,54 200,66 C 236,78 274,56 322,60 C 358,63 388,68 416,80" />
        <path d="M 106,86 C 136,74 162,72 184,74" strokeWidth={0.85} />
        <path d="M 244,68 C 266,52 292,48 316,54" strokeWidth={0.85} />

        {/* Right border flowing organic stem */}
        <path d="M 424,94 C 454,132 458,180 434,228 C 414,268 438,298 442,334 C 446,374 468,412 436,464 C 414,498 430,536 426,574 C 422,604 456,626 446,646 C 436,664 398,662 368,644" />
        {/* Whimsical curling tendril loop at bottom-right corner */}
        <path d="M 420,602 C 444,600 458,620 444,638 C 430,656 398,654 374,644 C 362,640 352,652 360,660 C 368,666 376,656 370,648" strokeWidth={0.95} />

        {/* Bottom vine sweeping right to left */}
        <path d="M 366,644 C 330,636 296,628 264,622 C 228,616 196,634 156,640 C 126,644 100,634 80,620" />
        <path d="M 110,606 C 136,592 160,590 182,594" strokeWidth={0.85} />

        {/* Left border flowing organic stem */}
        <path d="M 74,604 C 48,566 44,518 62,474 C 78,434 54,398 60,356 C 64,324 54,284 68,242 C 80,206 60,174 72,138 C 78,116 74,94 74,76" />
        <path d="M 60,446 C 72,418 76,390 70,362" strokeWidth={0.85} />
      </g>

      {/* Leaf clusters & berry sprigs around the entire perimeter */}
      {/* Top-left & top edge foliage */}
      <SlenderLeaf x={112} y={76} scale={0.95} rotate={56} colors={colors} />
      <SlenderLeaf x={134} y={64} scale={0.82} rotate={34} colors={colors} />
      <SlenderLeaf x={152} y={62} scale={0.76} rotate={72} colors={colors} />
      <SlenderLeaf x={102} y={108} scale={1.15} rotate={136} colors={colors} />
      <SlenderLeaf x={118} y={116} scale={0.85} rotate={118} colors={colors} />
      <BerrySprig x={84} y={160} scale={0.95} rotate={154} colors={colors} />
      <BerrySprig x={66} y={168} scale={0.82} rotate={188} colors={colors} />

      <SlenderLeaf x={242} y={66} scale={0.88} rotate={44} colors={colors} />
      <SlenderLeaf x={260} y={64} scale={0.8} rotate={68} colors={colors} />
      <SlenderLeaf x={274} y={76} scale={0.78} rotate={104} colors={colors} />
      <SlenderLeaf x={286} y={56} scale={0.75} rotate={24} colors={colors} />
      <BerrySprig x={256} y={62} scale={0.85} rotate={74} colors={colors} />
      <SlenderLeaf x={368} y={56} scale={0.9} rotate={22} colors={colors} />
      <SlenderLeaf x={380} y={110} scale={1.1} rotate={-106} colors={colors} />
      <SlenderLeaf x={398} y={118} scale={0.85} rotate={-128} colors={colors} />

      {/* Right edge foliage */}
      <SlenderLeaf x={446} y={128} scale={0.85} rotate={20} colors={colors} />
      <SlenderLeaf x={450} y={146} scale={0.75} rotate={44} colors={colors} />
      <SlenderLeaf x={442} y={196} scale={0.95} rotate={152} colors={colors} />
      <SlenderLeaf x={452} y={214} scale={0.88} rotate={168} colors={colors} />
      <SlenderLeaf x={432} y={222} scale={0.8} rotate={208} colors={colors} />
      <BerrySprig x={440} y={232} scale={0.95} rotate={170} colors={colors} />
      <SlenderLeaf x={410} y={346} scale={0.95} rotate={-124} colors={colors} />
      <SlenderLeaf x={418} y={362} scale={0.85} rotate={-152} colors={colors} />
      <BerrySprig x={422} y={368} scale={0.92} rotate={-158} colors={colors} />
      <SlenderLeaf x={448} y={422} scale={0.72} rotate={154} colors={colors} />
      <SlenderLeaf x={432} y={482} scale={0.88} rotate={14} colors={colors} />
      <SlenderLeaf x={434} y={502} scale={0.82} rotate={-16} colors={colors} />
      <BerrySprig x={452} y={512} scale={0.85} rotate={24} colors={colors} />
      <SlenderLeaf x={416} y={644} scale={1.0} rotate={-72} colors={colors} />
      <SlenderLeaf x={436} y={646} scale={0.88} rotate={-92} colors={colors} />

      {/* Bottom edge foliage */}
      <SlenderLeaf x={260} y={634} scale={1.08} rotate={-84} colors={colors} />
      <SlenderLeaf x={242} y={644} scale={1.02} rotate={-66} colors={colors} />
      <SlenderLeaf x={228} y={642} scale={0.88} rotate={-108} colors={colors} />
      <SlenderLeaf x={166} y={634} scale={0.85} rotate={42} colors={colors} />
      <SlenderLeaf x={150} y={638} scale={0.78} rotate={68} colors={colors} />
      <SlenderLeaf x={132} y={646} scale={0.82} rotate={120} colors={colors} />
      <SlenderLeaf x={118} y={596} scale={0.82} rotate={36} colors={colors} />
      <SlenderLeaf x={346} y={638} scale={0.7} rotate={-36} filled colors={colors} />

      {/* Left edge foliage */}
      <SlenderLeaf x={62} y={208} scale={0.92} rotate={-154} colors={colors} />
      <SlenderLeaf x={54} y={232} scale={0.82} rotate={-136} colors={colors} />
      <SlenderLeaf x={64} y={272} scale={1.12} rotate={34} colors={colors} />
      <SlenderLeaf x={56} y={288} scale={0.98} rotate={12} colors={colors} />
      <SlenderLeaf x={52} y={316} scale={0.88} rotate={-28} colors={colors} />
      <SlenderLeaf x={64} y={388} scale={0.86} rotate={-146} colors={colors} />
      <SlenderLeaf x={78} y={394} scale={0.78} rotate={146} colors={colors} />
      <SlenderLeaf x={48} y={468} scale={0.76} rotate={-16} colors={colors} />
      <SlenderLeaf x={56} y={474} scale={0.72} rotate={18} colors={colors} />
      <SlenderLeaf x={78} y={462} scale={0.92} rotate={42} colors={colors} />
      <SlenderLeaf x={82} y={448} scale={0.78} rotate={16} colors={colors} />
      <SlenderLeaf x={106} y={564} scale={0.85} rotate={52} colors={colors} />

      {/* Small filled accent leaflets for delicate pen-and-ink contrast */}
      <SlenderLeaf x={294} y={84} scale={0.44} rotate={152} filled colors={colors} />
      <SlenderLeaf x={446} y={294} scale={0.42} rotate={146} filled colors={colors} />
      <SlenderLeaf x={416} y={396} scale={0.44} rotate={-162} filled colors={colors} />
      <SlenderLeaf x={144} y={654} scale={0.42} rotate={132} filled colors={colors} />
      <SlenderLeaf x={68} y={190} scale={0.42} rotate={164} filled colors={colors} />

      {/* Hero botanical blooms positioned around the perimeter */}
      {/* Top-left corner pair */}
      <WildAnemone x={78} y={70} scale={0.98} rotate={-12} colors={colors} />
      <WildAnemone x={72} y={136} scale={0.68} rotate={24} colors={colors} />

      {/* Top edge blooms */}
      <SidePeonyBlossom x={202} y={72} scale={0.82} rotate={86} colors={colors} />
      <BotanicalLily x={330} y={66} scale={0.94} rotate={18} colors={colors} />

      {/* Top-right corner hero peony */}
      <SidePeonyBlossom x={412} y={84} scale={1.0} rotate={-16} colors={colors} />

      {/* Right edge blooms */}
      <CuppedBlossom x={418} y={172} scale={0.86} rotate={-24} colors={colors} />
      <BotanicalLily x={432} y={316} scale={0.96} rotate={28} colors={colors} />
      <TulipBud x={428} y={434} scale={0.88} rotate={-152} colors={colors} />
      <CuppedBlossom x={416} y={558} scale={0.96} rotate={-36} colors={colors} />

      {/* Bottom edge blooms */}
      <WildAnemone x={316} y={616} scale={0.8} rotate={-28} colors={colors} />
      <TulipBud x={246} y={596} scale={0.92} rotate={-28} colors={colors} />
      <TulipBud x={190} y={592} scale={0.78} rotate={84} colors={colors} />

      {/* Bottom-left hero anemone & lily */}
      <BotanicalLily x={68} y={534} scale={0.94} rotate={-18} colors={colors} />
      <WildAnemone x={80} y={614} scale={1.0} rotate={16} colors={colors} />

      {/* Mid-left spiral garden rose */}
      <SpiralRose x={82} y={334} scale={0.95} rotate={-12} colors={colors} />
    </g>
  );
}

/**
 * Coordinated botanical wreath for 500 x 350 landscape 2-Up RSVP cards (5 x 3.5 in).
 */
export function LandscapeRsvpWreath({ colors }: { colors: BotanicalInkColors }) {
  const { ink } = colors;

  return (
    <g>
      {/* Graceful horizontal-rectangle perimeter vine */}
      <g fill="none" stroke={ink} strokeWidth={1.0} strokeLinecap="round" strokeLinejoin="round">
        {/* Top vine */}
        <path d="M 74,48 C 138,28 214,32 270,40 C 330,48 386,32 430,52" />
        {/* Right vine */}
        <path d="M 442,66 C 466,112 462,168 450,214 C 440,252 462,282 446,304 C 430,322 396,318 366,306" />
        {/* Bottom vine */}
        <path d="M 366,306 C 304,316 236,302 174,312 C 130,318 92,312 64,292" />
        {/* Left vine */}
        <path d="M 56,278 C 36,230 42,174 52,126 C 58,96 52,70 68,52" />
      </g>

      {/* Perimeter leaves & dainty berry sprigs */}
      <SlenderLeaf x={118} y={40} scale={0.82} rotate={62} colors={colors} />
      <SlenderLeaf x={144} y={36} scale={0.74} rotate={82} colors={colors} />
      <BerrySprig x={196} y={36} scale={0.76} rotate={78} colors={colors} />
      <SlenderLeaf x={312} y={42} scale={0.82} rotate={-62} colors={colors} />
      <SlenderLeaf x={358} y={40} scale={0.78} rotate={-86} colors={colors} />

      <SlenderLeaf x={456} y={118} scale={0.82} rotate={154} colors={colors} />
      <BerrySprig x={454} y={142} scale={0.78} rotate={176} colors={colors} />
      <SlenderLeaf x={452} y={240} scale={0.8} rotate={18} colors={colors} />

      <SlenderLeaf x={384} y={310} scale={0.84} rotate={-74} colors={colors} />
      <SlenderLeaf x={294} y={310} scale={0.8} rotate={-106} colors={colors} />
      <BerrySprig x={242} y={308} scale={0.76} rotate={-88} colors={colors} />
      <SlenderLeaf x={136} y={312} scale={0.82} rotate={66} colors={colors} />

      <SlenderLeaf x={46} y={120} scale={0.8} rotate={24} colors={colors} />
      <BerrySprig x={48} y={214} scale={0.78} rotate={-16} colors={colors} />
      <SlenderLeaf x={52} y={244} scale={0.78} rotate={-152} colors={colors} />

      {/* Corner & midpoint matching botanical blooms */}
      <WildAnemone x={62} y={54} scale={0.82} rotate={-14} colors={colors} />
      <BotanicalLily x={256} y={38} scale={0.72} rotate={12} colors={colors} />
      <SidePeonyBlossom x={432} y={62} scale={0.8} rotate={-18} colors={colors} />
      <TulipBud x={454} y={192} scale={0.74} rotate={-164} colors={colors} />
      <WildAnemone x={432} y={292} scale={0.8} rotate={24} colors={colors} />
      <TulipBud x={190} y={308} scale={0.72} rotate={76} colors={colors} />
      <BotanicalLily x={62} y={290} scale={0.8} rotate={-22} colors={colors} />
      <SpiralRose x={48} y={172} scale={0.74} rotate={-10} colors={colors} />
    </g>
  );
}

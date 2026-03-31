import { MEASUREMENTS_CM } from '../constants/measurements.js';
import { PATTERN_CONFIG } from '../constants/patternConfig.js';

const CM_TO_MM = 10;

/**
 * Generates all pattern pieces for a given design configuration.
 * All coordinates are in mm (suitable for SVG with mm viewBox).
 * Returns an array of PatternPiece objects.
 */
export function getPatternPieces(size, neckStyle, sleeveStyle) {
  const m = MEASUREMENTS_CM[size];
  const seam = PATTERN_CONFIG.seamAllowance_cm * CM_TO_MM;  // mm
  const bleed = PATTERN_CONFIG.bleed_mm;                     // mm

  const pieces = [
    buildFrontBodyPiece(m, seam, bleed, neckStyle),
    buildBackBodyPiece(m, seam, bleed),
  ];

  if (sleeveStyle === 'short') {
    pieces.push(buildSleevePiece(m, seam, bleed));
  }

  pieces.push(buildCollarPiece(m, seam, bleed, neckStyle));

  return pieces;
}

// ─── Front Body ──────────────────────────────────────────────────────────────

function buildFrontBodyPiece(m, seam, bleed) {
  const W = (m.chest / 2) * CM_TO_MM;  // half chest in mm
  const H = m.length * CM_TO_MM;
  const shW = m.shoulder * CM_TO_MM;
  const neckW = shW * 0.40;
  const neckD = H * 0.14;              // V-neck depth
  const armholeD = H * 0.23;
  const armholeW = (W - shW) / 2;

  const cx = W / 2;
  const shL = cx - shW / 2;
  const shR = cx + shW / 2;
  const neckL = cx - neckW / 2;
  const neckR = cx + neckW / 2;

  // Base cutting line path (at 0,0 origin)
  const cuttingPath = [
    `M ${shL} 0`,
    `C ${shL - armholeW * 0.3} ${armholeD * 0.4}`,
    `  ${armholeW * 0.1} ${armholeD * 0.6}`,
    `  0 ${armholeD}`,
    `L 0 ${H}`,
    `L ${W} ${H}`,
    `L ${W} ${armholeD}`,
    `C ${W - armholeW * 0.1} ${armholeD * 0.6}`,
    `  ${shR + armholeW * 0.3} ${armholeD * 0.4}`,
    `  ${shR} 0`,
    `L ${neckR} 0`,
    `L ${cx} ${neckD}`,
    `L ${neckL} 0`,
    `Z`,
  ].join(' ');

  return {
    id: 'front_body',
    label: 'Frente',
    width_mm: W + bleed * 2,
    height_mm: H + bleed * 2,
    offsetX: bleed,
    offsetY: bleed,
    cuttingPath,
    seamPath: offsetPath(cuttingPath, seam, W, H),
    bleedPath: offsetPath(cuttingPath, -bleed, W, H),
    grain: { x1: W / 2, y1: 20, x2: W / 2, y2: H - 20 },
    designRegion: { x: 0, y: 0, width: W, height: H },
    side: 'front',
  };
}

function buildBackBodyPiece(m, seam, bleed) {
  const W = (m.chest / 2) * CM_TO_MM;
  const H = m.length * CM_TO_MM;
  const shW = m.shoulder * CM_TO_MM;
  const neckW = shW * 0.40;
  const neckD = H * 0.07;              // shallow scoop neck
  const armholeD = H * 0.23;
  const armholeW = (W - shW) / 2;

  const cx = W / 2;
  const shL = cx - shW / 2;
  const shR = cx + shW / 2;
  const neckL = cx - neckW / 2;
  const neckR = cx + neckW / 2;
  const neckCtrlY = neckD * 0.3;

  const cuttingPath = [
    `M ${shL} 0`,
    `C ${shL - armholeW * 0.3} ${armholeD * 0.4}`,
    `  ${armholeW * 0.1} ${armholeD * 0.6}`,
    `  0 ${armholeD}`,
    `L 0 ${H}`,
    `L ${W} ${H}`,
    `L ${W} ${armholeD}`,
    `C ${W - armholeW * 0.1} ${armholeD * 0.6}`,
    `  ${shR + armholeW * 0.3} ${armholeD * 0.4}`,
    `  ${shR} 0`,
    `L ${neckR} 0`,
    `C ${neckR} ${neckCtrlY + neckD * 0.4}`,
    `  ${cx + (neckR - cx) * 0.5} ${neckD}`,
    `  ${cx} ${neckD}`,
    `C ${cx - (neckR - cx) * 0.5} ${neckD}`,
    `  ${neckL} ${neckCtrlY + neckD * 0.4}`,
    `  ${neckL} 0`,
    `Z`,
  ].join(' ');

  return {
    id: 'back_body',
    label: 'Espalda',
    width_mm: W + bleed * 2,
    height_mm: H + bleed * 2,
    offsetX: bleed,
    offsetY: bleed,
    cuttingPath,
    seamPath: offsetPath(cuttingPath, seam, W, H),
    bleedPath: offsetPath(cuttingPath, -bleed, W, H),
    grain: { x1: W / 2, y1: 20, x2: W / 2, y2: H - 20 },
    designRegion: { x: 0, y: 0, width: W, height: H },
    side: 'back',
  };
}

// ─── Sleeve ───────────────────────────────────────────────────────────────────

function buildSleevePiece(m, seam, bleed) {
  const W = m.sleeve * CM_TO_MM;
  const H = (m.shoulder * 0.28) * CM_TO_MM;  // sleeve height ≈ 28% of shoulder

  // Simple trapezoid sleeve
  const topW = W;
  const botW = W * 0.85;
  const botOffset = (topW - botW) / 2;

  const cuttingPath = [
    `M 0 0`,
    `L ${topW} 0`,
    `L ${topW - botOffset} ${H}`,
    `L ${botOffset} ${H}`,
    `Z`,
  ].join(' ');

  return {
    id: 'sleeve',
    label: 'Manga',
    width_mm: W + bleed * 2,
    height_mm: H + bleed * 2,
    offsetX: bleed,
    offsetY: bleed,
    cuttingPath,
    seamPath: offsetPath(cuttingPath, seam, W, H),
    bleedPath: offsetPath(cuttingPath, -bleed, W, H),
    grain: { x1: W / 2, y1: 5, x2: W / 2, y2: H - 5 },
    designRegion: null,
    side: null,
  };
}

// ─── Collar ───────────────────────────────────────────────────────────────────

function buildCollarPiece(m, seam, bleed, neckStyle) {
  const shW = m.shoulder * CM_TO_MM;
  const neckW = shW * 0.40;
  // Collar length = perimeter of neck opening (approximated)
  const collarLen = neckStyle === 'v-neck'
    ? neckW * 2.4
    : neckW * Math.PI;
  const collarHeight = 20;  // 20mm collar band height

  const cuttingPath = [
    `M 0 0`,
    `L ${collarLen} 0`,
    `L ${collarLen} ${collarHeight}`,
    `L 0 ${collarHeight}`,
    `Z`,
  ].join(' ');

  return {
    id: 'collar',
    label: 'Cuello',
    width_mm: collarLen + bleed * 2,
    height_mm: collarHeight + bleed * 2,
    offsetX: bleed,
    offsetY: bleed,
    cuttingPath,
    seamPath: offsetPath(cuttingPath, seam, collarLen, collarHeight),
    bleedPath: offsetPath(cuttingPath, -bleed, collarLen, collarHeight),
    grain: { x1: collarLen / 2, y1: 3, x2: collarLen / 2, y2: collarHeight - 3 },
    designRegion: null,
    side: null,
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Approximates an inset/outset of a simple rectangular-like bounding box.
 * For complex paths we use a simplified bounding box inset as the seam/bleed line.
 * delta > 0 = inset (seam), delta < 0 = expand (bleed)
 */
function offsetPath(originalPath, delta, W, H) {
  // Parse rough bounding box from path and offset it uniformly
  // This is a simplified approach — for production, use a proper path offset library
  const inset = delta;
  const x = inset < 0 ? -Math.abs(inset) : inset;
  const y = inset < 0 ? -Math.abs(inset) : inset;
  const w = W - (inset > 0 ? inset * 2 : 0) + (inset < 0 ? Math.abs(inset) * 2 : 0);
  const h = H - (inset > 0 ? inset * 2 : 0) + (inset < 0 ? Math.abs(inset) * 2 : 0);

  // Return a simplified rectangular approximation of the offset
  return `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
}

import { PATTERN_CONFIG } from '../constants/patternConfig.js';

/**
 * Generates SVG markup for production marks on a pattern piece.
 * All coordinates are in mm (pattern piece local space).
 */
export function generatePatternMarksSVG(piece, size) {
  const cfg = PATTERN_CONFIG;
  const offsetX = piece.offsetX;
  const offsetY = piece.offsetY;
  const W = piece.width_mm - offsetX * 2;
  const H = piece.height_mm - offsetY * 2;

  const parts = [];

  // 1. Bleed line (outermost, green dashed) — bounding rect
  parts.push(`
    <rect
      x="0" y="0"
      width="${piece.width_mm}" height="${piece.height_mm}"
      fill="none"
      stroke="${cfg.bleedLineColor}"
      stroke-width="${cfg.markLineWidth_pt}"
      stroke-dasharray="4,2"
    />`);

  // 2. Cutting line (solid red) — the actual cut path, offset by bleed
  parts.push(`
    <g transform="translate(${offsetX}, ${offsetY})">
      <path
        d="${piece.cuttingPath}"
        fill="none"
        stroke="${cfg.cuttingLineColor}"
        stroke-width="0.8"
      />
    </g>`);

  // 3. Seam allowance line (blue dashed) — inset from cutting line
  parts.push(`
    <g transform="translate(${offsetX}, ${offsetY})">
      <path
        d="${piece.seamPath}"
        fill="none"
        stroke="${cfg.seamLineColor}"
        stroke-width="${cfg.markLineWidth_pt}"
        stroke-dasharray="6,3"
      />
    </g>`);

  // 4. Grain line (vertical center arrow)
  const g = piece.grain;
  const gx = g.x1 + offsetX;
  const gy1 = g.y1 + offsetY;
  const gy2 = g.y2 + offsetY;
  const arrowSize = 4;

  parts.push(`
    <g stroke="${cfg.grainLineColor}" fill="${cfg.grainLineColor}">
      <line x1="${gx}" y1="${gy1}" x2="${gx}" y2="${gy2}" stroke-width="0.6"/>
      <!-- Top arrow -->
      <polygon points="${gx - arrowSize / 2},${gy1 + arrowSize + 2} ${gx + arrowSize / 2},${gy1 + arrowSize + 2} ${gx},${gy1 + 2}"/>
      <!-- Bottom arrow -->
      <polygon points="${gx - arrowSize / 2},${gy2 - arrowSize - 2} ${gx + arrowSize / 2},${gy2 - arrowSize - 2} ${gx},${gy2 - 2}"/>
    </g>`);

  // 5. Corner registration marks (small L-shapes at each corner)
  const tickLen = 6;
  const tickGap = 1;
  const corners = [
    { x: 0,             y: 0,              dx1: tickLen, dy1: 0, dx2: 0, dy2: tickLen },
    { x: piece.width_mm, y: 0,             dx1: -tickLen, dy1: 0, dx2: 0, dy2: tickLen },
    { x: 0,             y: piece.height_mm, dx1: tickLen, dy1: 0, dx2: 0, dy2: -tickLen },
    { x: piece.width_mm, y: piece.height_mm, dx1: -tickLen, dy1: 0, dx2: 0, dy2: -tickLen },
  ];

  corners.forEach(c => {
    parts.push(`
      <line x1="${c.x}" y1="${c.y}" x2="${c.x + c.dx1}" y2="${c.y + c.dy1}"
        stroke="#333" stroke-width="0.5"/>
      <line x1="${c.x}" y1="${c.y}" x2="${c.x + c.dx2}" y2="${c.y + c.dy2}"
        stroke="#333" stroke-width="0.5"/>`);
  });

  // 6. Label (piece name + size) at bottom center
  const labelY = piece.height_mm - 4;
  const labelX = piece.width_mm / 2;
  parts.push(`
    <text
      x="${labelX}" y="${labelY}"
      text-anchor="middle"
      font-size="${cfg.labelFontSize_pt}"
      font-family="Arial, sans-serif"
      fill="#1a1a1a"
    >${piece.label} — Talla ${size}</text>`);

  // 7. Seam allowance label
  parts.push(`
    <text
      x="${offsetX + 3}" y="${offsetY - 1}"
      font-size="5"
      font-family="Arial, sans-serif"
      fill="${cfg.seamLineColor}"
    >SA ${PATTERN_CONFIG.seamAllowance_cm}cm</text>`);

  // 8. Bleed label
  parts.push(`
    <text
      x="1" y="4"
      font-size="4"
      font-family="Arial, sans-serif"
      fill="${cfg.bleedLineColor}"
    >Sangrado ${PATTERN_CONFIG.bleed_mm}mm</text>`);

  return parts.join('\n');
}

/**
 * Generates a full SVG string for a single pattern piece including design and marks.
 */
export function buildPieceSVG(piece, size, designElementsSVG = []) {
  const W = piece.width_mm;
  const H = piece.height_mm;

  const designLayer = designElementsSVG.length > 0
    ? `<g id="design-layer" transform="translate(${piece.offsetX}, ${piece.offsetY})">\n${designElementsSVG.join('\n')}\n</g>`
    : '';

  return `<svg
  xmlns="http://www.w3.org/2000/svg"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  viewBox="0 0 ${W} ${H}"
  width="${W}mm"
  height="${H}mm"
>
  <!-- Background -->
  <rect width="${W}" height="${H}" fill="white"/>

  <!-- Design elements -->
  ${designLayer}

  <!-- Production marks -->
  <g id="marks-layer">
    ${generatePatternMarksSVG(piece, size)}
  </g>
</svg>`;
}

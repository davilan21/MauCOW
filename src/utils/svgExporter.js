import { getPatternPieces } from '../templates/patternPieces.js';
import { mapElementsToPatternPiece, elementsToSVG } from './coordinateMapper.js';
import { generatePatternMarksSVG } from './patternMarks.js';

const GAP_MM = 20; // gap between pieces in the layout

/**
 * Exports the full design as a single SVG with all pattern pieces.
 * Returns an SVG string.
 */
export function exportDesignSVG(design) {
  const { size, neckStyle, sleeveStyle, elements } = design;
  const pieces = getPatternPieces(size, neckStyle, sleeveStyle);

  // Build pieces with mapped design elements
  const pieceData = pieces.map(piece => {
    let designSVGEls = [];
    if (piece.designRegion && piece.side) {
      const sideElements = elements[piece.side] || [];
      const mapped = mapElementsToPatternPiece(sideElements, piece, size, piece.side);
      designSVGEls = elementsToSVG(mapped);
    }
    return { piece, designSVGEls };
  });

  // Layout: 2-column grid
  const cols = 2;
  let x = 0, y = 0;
  let rowMaxH = 0;
  let totalW = 0;
  let totalH = 0;

  const layout = pieceData.map((pd, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);

    if (col === 0 && row > 0) {
      y += rowMaxH + GAP_MM;
      x = 0;
      rowMaxH = 0;
    } else if (col > 0) {
      x += pieceData[i - 1].piece.width_mm + GAP_MM;
    }

    rowMaxH = Math.max(rowMaxH, pd.piece.height_mm);
    totalW = Math.max(totalW, x + pd.piece.width_mm);
    totalH = y + pd.piece.height_mm;

    return { ...pd, px: x, py: y };
  });

  // Correct totalH for last row
  totalH = y + rowMaxH;

  const groups = layout.map(({ piece, designSVGEls, px, py }) => {
    const W = piece.width_mm;
    const H = piece.height_mm;
    const offsetX = piece.offsetX;
    const offsetY = piece.offsetY;

    const designLayer = designSVGEls.length > 0
      ? `<g id="design-${piece.id}" transform="translate(${offsetX}, ${offsetY})">${designSVGEls.join('')}</g>`
      : '';

    return `
  <g transform="translate(${px}, ${py})">
    <rect width="${W}" height="${H}" fill="white" stroke="#e2e8f0" stroke-width="0.3"/>
    ${designLayer}
    <g id="marks-${piece.id}">
      ${generatePatternMarksSVG(piece, size)}
    </g>
  </g>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg
  xmlns="http://www.w3.org/2000/svg"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  viewBox="0 0 ${totalW + GAP_MM} ${totalH + GAP_MM}"
  width="${totalW + GAP_MM}mm"
  height="${totalH + GAP_MM}mm"
>
  <!-- MauCOW Tennis Shirt Designer -->
  <!-- Design: ${escapeXML(design.name)} | Size: ${size} | Production: ${design.productionType} -->
  <!-- Red line = Cut line | Blue dashed = Seam allowance (${design.productionType === 'sublimation' ? '1cm' : '1cm'}) | Green dashed = Bleed (3mm) -->

  <rect width="${totalW + GAP_MM}" height="${totalH + GAP_MM}" fill="#f8fafc"/>

  <!-- Title -->
  <text x="${(totalW + GAP_MM) / 2}" y="8"
    text-anchor="middle" font-size="6" font-family="Arial, sans-serif" fill="#64748b">
    ${escapeXML(design.name)} — Talla ${size} — ${design.productionType}
  </text>

  <g transform="translate(${GAP_MM / 2}, ${GAP_MM / 2})">
    ${groups.join('')}
  </g>
</svg>`;
}

function escapeXML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Triggers a browser download of an SVG string.
 */
export function downloadSVG(svgString, filename) {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

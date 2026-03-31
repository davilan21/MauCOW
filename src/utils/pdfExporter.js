import { jsPDF } from 'jspdf';
import { svg2pdf } from 'svg2pdf.js';
import { getPatternPieces } from '../templates/patternPieces.js';
import { mapElementsToPatternPiece, elementsToSVG } from './coordinateMapper.js';
import { generatePatternMarksSVG } from './patternMarks.js';
import { PRODUCTION_TYPES } from '../constants/patternConfig.js';

/**
 * Generates and downloads a PDF with all pattern pieces.
 * Uses jsPDF + svg2pdf.js to keep paths fully vector.
 */
export async function exportDesignPDF(design) {
  const { size, neckStyle, sleeveStyle, elements, name, productionType } = design;
  const pieces = getPatternPieces(size, neckStyle, sleeveStyle);

  // A1 landscape: 841 × 594 mm (jsPDF uses mm by default)
  const pdf = new jsPDF({
    unit: 'mm',
    format: 'a1',
    orientation: 'landscape',
  });

  const pageW = 841;
  const pageH = 594;
  const margin = 15;

  // ── Page 1: Title page ────────────────────────────────────────────────────
  pdf.setFillColor(248, 250, 252);
  pdf.rect(0, 0, pageW, pageH, 'F');

  pdf.setFontSize(28);
  pdf.setTextColor(15, 23, 42);
  pdf.setFont('helvetica', 'bold');
  pdf.text(name, pageW / 2, pageH / 2 - 40, { align: 'center' });

  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(71, 85, 105);
  pdf.text(`Talla: ${size}`, pageW / 2, pageH / 2 - 15, { align: 'center' });
  pdf.text(`Producción: ${PRODUCTION_TYPES[productionType] || productionType}`, pageW / 2, pageH / 2, { align: 'center' });
  pdf.text(`Cuello: ${neckStyle === 'v-neck' ? 'V' : 'Redondo'} | Mangas: ${sleeveStyle === 'short' ? 'Cortas' : 'Sin mangas'}`, pageW / 2, pageH / 2 + 15, { align: 'center' });

  pdf.setFontSize(10);
  pdf.setTextColor(148, 163, 184);
  pdf.text(`Generado por MauCOW Shirt Designer — ${new Date().toLocaleDateString('es-CO')}`, pageW / 2, pageH / 2 + 40, { align: 'center' });

  // Legend
  pdf.setFontSize(9);
  const legendY = pageH - margin - 30;
  pdf.setDrawColor(225, 29, 72);  // red
  pdf.setLineWidth(0.8);
  pdf.line(margin, legendY, margin + 15, legendY);
  pdf.setTextColor(71, 85, 105);
  pdf.text('Línea de corte', margin + 18, legendY + 1);

  pdf.setDrawColor(37, 99, 235);  // blue
  pdf.setLineDashPattern([3, 2], 0);
  pdf.line(margin + 60, legendY, margin + 75, legendY);
  pdf.setLineDashPattern([], 0);
  pdf.text(`Costura (${design.seamAllowance || 1}cm)`, margin + 78, legendY + 1);

  pdf.setDrawColor(22, 163, 74);  // green
  pdf.setLineDashPattern([2, 1], 0);
  pdf.line(margin + 130, legendY, margin + 145, legendY);
  pdf.setLineDashPattern([], 0);
  pdf.text('Sangrado (3mm)', margin + 148, legendY + 1);

  // ── Pages 2+: Pattern pieces ──────────────────────────────────────────────
  for (const piece of pieces) {
    pdf.addPage('a1', 'landscape');

    let designSVGEls = [];
    if (piece.designRegion && piece.side) {
      const sideElements = elements[piece.side] || [];
      const mapped = mapElementsToPatternPiece(sideElements, piece, size, piece.side);
      designSVGEls = elementsToSVG(mapped);
    }

    const pW = piece.width_mm;
    const pH = piece.height_mm;
    const offsetX = piece.offsetX;
    const offsetY = piece.offsetY;

    const designLayer = designSVGEls.length > 0
      ? `<g transform="translate(${offsetX}, ${offsetY})">${designSVGEls.join('')}</g>`
      : '';

    const svgContent = `<svg
      xmlns="http://www.w3.org/2000/svg"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      viewBox="0 0 ${pW} ${pH}"
      width="${pW}" height="${pH}"
    >
      <rect width="${pW}" height="${pH}" fill="white"/>
      ${designLayer}
      <g>${generatePatternMarksSVG(piece, size)}</g>
    </svg>`;

    // Center the piece on the page
    const drawX = (pageW - pW) / 2;
    const drawY = (pageH - pH) / 2;

    // Inject SVG into a hidden DOM element for svg2pdf
    const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svgEl.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    svgEl.setAttribute('viewBox', `0 0 ${pW} ${pH}`);
    svgEl.setAttribute('width', `${pW}`);
    svgEl.setAttribute('height', `${pH}`);
    svgEl.innerHTML = `
      <rect width="${pW}" height="${pH}" fill="white"/>
      ${designLayer}
      <g>${generatePatternMarksSVG(piece, size)}</g>
    `;
    svgEl.style.position = 'absolute';
    svgEl.style.left = '-9999px';
    document.body.appendChild(svgEl);

    try {
      await svg2pdf(svgEl, pdf, {
        x: drawX,
        y: drawY,
        width: pW,
        height: pH,
      });
    } finally {
      document.body.removeChild(svgEl);
    }
  }

  pdf.save(`${name.replace(/\s+/g, '_')}_${size}.pdf`);
}

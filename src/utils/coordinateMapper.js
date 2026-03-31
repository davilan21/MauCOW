import { CANVAS_WIDTH_PX, CANVAS_HEIGHT_PX, getScaleFactor, MEASUREMENTS_CM } from '../constants/measurements.js';

const CM_TO_MM = 10;

/**
 * Maps canvas-space design elements to pattern-piece-space coordinates.
 *
 * Canvas space: 600×720 px, shirt centered
 * Pattern piece space: mm coordinates, origin at top-left of piece
 */
export function mapElementsToPatternPiece(elements, piece, size, side) {
  if (!piece.designRegion || elements.length === 0) return [];

  const scale = getScaleFactor(size);
  const m = MEASUREMENTS_CM[size];

  // Canvas shirt bounding box (matches shirtPaths.js geometry)
  const bodyWidth = (m.chest / 2) * scale;
  const bodyLength = m.length * scale;
  const canvasCenterX = CANVAS_WIDTH_PX / 2;
  const canvasTopY = (CANVAS_HEIGHT_PX - bodyLength) / 2;

  const shirtBBox = {
    x: canvasCenterX - bodyWidth / 2,
    y: canvasTopY,
    width: bodyWidth,
    height: bodyLength,
  };

  // Pattern piece bounding box in mm
  const pieceBBox = piece.designRegion;

  return elements
    .filter(el => el.side === side || !el.side)
    .map(el => {
      const fp = el.fabricProps;

      // Normalize element position within shirt bbox (0..1)
      const normX = (fp.left - shirtBBox.x) / shirtBBox.width;
      const normY = (fp.top - shirtBBox.y) / shirtBBox.height;

      // Map to pattern piece mm coordinates
      const patternLeft = normX * pieceBBox.width;
      const patternTop = normY * pieceBBox.height;

      // Scale factor: canvas px per cm → pattern mm per unit
      const pxPerCm = scale;
      const mmPerCm = CM_TO_MM;
      const scaleRatio = mmPerCm / pxPerCm;

      return {
        ...el,
        fabricProps: {
          ...fp,
          left: patternLeft,
          top: patternTop,
          scaleX: (fp.scaleX || 1) * scaleRatio,
          scaleY: (fp.scaleY || 1) * scaleRatio,
        },
      };
    });
}

/**
 * Builds SVG content for design elements to be placed on a pattern piece.
 * Returns SVG element strings.
 */
export function elementsToSVG(mappedElements) {
  return mappedElements.map(el => {
    const fp = el.fabricProps;
    const x = fp.left;
    const y = fp.top;
    const angle = fp.angle || 0;
    const sx = fp.scaleX || 1;
    const sy = fp.scaleY || 1;
    const transform = `translate(${x}, ${y}) rotate(${angle}) scale(${sx}, ${sy})`;

    if (el.type === 'text') {
      const weight = el.fontWeight === 'bold' ? 'bold' : 'normal';
      const style = el.fontStyle === 'italic' ? 'italic' : 'normal';
      const size = el.fontSize || 12;
      return `<text
        transform="${transform}"
        font-family="${el.fontFamily || 'Arial'}"
        font-size="${size}"
        font-weight="${weight}"
        font-style="${style}"
        fill="${el.fill || '#000000'}"
        text-anchor="middle"
        dominant-baseline="middle"
      >${escapeXML(el.text || '')}</text>`;
    }

    if (el.type === 'image' || el.type === 'logo') {
      const w = (el.originalWidth || 50) * sx;
      const h = (el.originalHeight || 50) * sy;
      if (!el.src || el.src.trim().startsWith('<svg')) return '';
      return `<image
        href="${el.src}"
        x="${-w / 2}"
        y="${-h / 2}"
        width="${w}"
        height="${h}"
        transform="translate(${x}, ${y}) rotate(${angle})"
        preserveAspectRatio="xMidYMid meet"
      />`;
    }

    return '';
  }).filter(Boolean);
}

function escapeXML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

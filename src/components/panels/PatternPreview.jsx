import React, { useMemo } from 'react';
import { useDesignStore } from '../../store/designStore.js';
import { getPatternPieces } from '../../templates/patternPieces.js';
import { generatePatternMarksSVG } from '../../utils/patternMarks.js';
import { mapElementsToPatternPiece, elementsToSVG } from '../../utils/coordinateMapper.js';
import { PATTERN_CONFIG } from '../../constants/patternConfig.js';

const GAP = 15;
const PREVIEW_SCALE = 0.8; // scale down for screen display (px/mm)

export default function PatternPreview() {
  const design = useDesignStore(s => s.design);
  const { size, neckStyle, sleeveStyle, elements } = design;

  const pieces = useMemo(
    () => getPatternPieces(size, neckStyle, sleeveStyle),
    [size, neckStyle, sleeveStyle]
  );

  // Layout: 2 columns
  const cols = 2;
  const layout = [];
  let x = GAP, y = GAP;
  let rowMaxH = 0;

  pieces.forEach((piece, i) => {
    const col = i % cols;
    if (col === 0 && i > 0) {
      y += rowMaxH + GAP;
      x = GAP;
      rowMaxH = 0;
    } else if (col > 0) {
      x += (layout[i - 1].piece.width_mm * PREVIEW_SCALE) + GAP;
    }
    rowMaxH = Math.max(rowMaxH, piece.height_mm * PREVIEW_SCALE);
    layout.push({ piece, px: x, py: y });
  });

  const totalW = Math.max(...layout.map(l => l.px + l.piece.width_mm * PREVIEW_SCALE)) + GAP;
  const totalH = y + rowMaxH + GAP;

  return (
    <div className="overflow-auto">
      <svg
        viewBox={`0 0 ${totalW} ${totalH}`}
        style={{ width: totalW, height: totalH, display: 'block' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width={totalW} height={totalH} fill="#f1f5f9" />

        {layout.map(({ piece, px, py }) => {
          const W = piece.width_mm * PREVIEW_SCALE;
          const H = piece.height_mm * PREVIEW_SCALE;
          const s = PREVIEW_SCALE;

          let designSVGStr = '';
          if (piece.designRegion && piece.side) {
            const sideElements = elements[piece.side] || [];
            const mapped = mapElementsToPatternPiece(sideElements, piece, size, piece.side);
            const svgEls = elementsToSVG(mapped);
            designSVGStr = svgEls.join('');
          }

          const marksStr = generatePatternMarksSVG(piece, size);

          return (
            <g key={piece.id} transform={`translate(${px}, ${py})`}>
              <rect width={W} height={H} fill="white" stroke="#e2e8f0" strokeWidth="0.5" />
              <g transform={`scale(${s})`}>
                {designSVGStr && (
                  <g
                    transform={`translate(${piece.offsetX}, ${piece.offsetY})`}
                    dangerouslySetInnerHTML={{ __html: designSVGStr }}
                  />
                )}
                <g dangerouslySetInnerHTML={{ __html: marksStr }} />
              </g>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="flex gap-4 text-xs text-slate-500 mt-3 px-1 flex-wrap">
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-0.5 bg-red-500" />
          <span>Línea de corte</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-0.5 border-t-2 border-blue-500 border-dashed" />
          <span>Costura ({PATTERN_CONFIG.seamAllowance_cm}cm)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-0.5 border-t-2 border-green-500 border-dashed" />
          <span>Sangrado ({PATTERN_CONFIG.bleed_mm}mm)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 border border-slate-400 flex items-center justify-center text-xs">↕</div>
          <span>Hilo</span>
        </div>
      </div>
    </div>
  );
}

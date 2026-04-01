import React, { useRef, useEffect, createContext, useContext } from 'react';
import { CANVAS_WIDTH_PX, CANVAS_HEIGHT_PX } from '../../constants/measurements.js';

// Context provides { fabricRef, ready }
export const CanvasContext = createContext({ fabricRef: { current: null }, ready: false });

export function useCanvas() {
  return useContext(CanvasContext);
}

// Pure rendering component — canvas lifecycle is managed in AppShell
export default function DesignCanvas({ canvasElRef, ready }) {
  return (
    <div className="flex items-center justify-center flex-1 bg-slate-100 overflow-auto p-4">
      <div className="relative shadow-xl rounded-lg overflow-hidden bg-white">
        <canvas
          ref={canvasElRef}
          style={{ width: CANVAS_WIDTH_PX, height: CANVAS_HEIGHT_PX, display: 'block' }}
        />
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80">
            <span className="text-slate-400 text-sm">Cargando diseñador...</span>
          </div>
        )}
      </div>
    </div>
  );
}

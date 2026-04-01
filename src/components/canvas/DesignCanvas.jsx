import React, { useRef, useEffect, createContext, useContext } from 'react';
import { CANVAS_WIDTH_PX, CANVAS_HEIGHT_PX } from '../../constants/measurements.js';
import { useFabricCanvas, applyShirtTemplate } from '../../hooks/useFabricCanvas.js';
import { useDesignSync } from '../../hooks/useDesignSync.js';
import { useDesignStore } from '../../store/designStore.js';

// Context provides { fabricRef, ready }
export const CanvasContext = createContext({ fabricRef: { current: null }, ready: false });

export function useCanvas() {
  return useContext(CanvasContext);
}

export default function DesignCanvas() {
  const canvasElRef = useRef(null);
  const { fabricRef, ready } = useFabricCanvas(canvasElRef);

  const size = useDesignStore(s => s.design.size);
  const neckStyle = useDesignStore(s => s.design.neckStyle);
  const sleeveStyle = useDesignStore(s => s.design.sleeveStyle);
  const activeSide = useDesignStore(s => s.activeSide);

  // Apply shirt template whenever style options change
  useEffect(() => {
    if (!ready || !fabricRef.current) return;
    applyShirtTemplate(fabricRef.current, size, activeSide, neckStyle, sleeveStyle);
  }, [ready, size, activeSide, neckStyle, sleeveStyle]);

  // Wire Fabric ↔ store synchronization
  useDesignSync(fabricRef, ready);

  return (
    <CanvasContext.Provider value={{ fabricRef, ready }}>
      <div className="flex items-center justify-center flex-1 bg-slate-100 overflow-hidden">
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
    </CanvasContext.Provider>
  );
}

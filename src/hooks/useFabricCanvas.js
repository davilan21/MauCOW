import { useEffect, useRef, useState } from 'react';
import { fabric } from 'fabric';
import { CANVAS_WIDTH_PX, CANVAS_HEIGHT_PX } from '../constants/measurements.js';
import { SHIRT_FILL_COLOR, SHIRT_STROKE_COLOR, SHIRT_STROKE_WIDTH } from '../constants/patternConfig.js';
import { getShirtPath } from '../templates/shirtPaths.js';

export function useFabricCanvas(canvasElRef) {
  const fabricRef = useRef(null);
  const initializedRef = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canvasElRef.current) return;
    // Guard against double-invocation (React StrictMode or HMR)
    if (initializedRef.current) return;
    initializedRef.current = true;

    const canvas = new fabric.Canvas(canvasElRef.current, {
      width: CANVAS_WIDTH_PX,
      height: CANVAS_HEIGHT_PX,
      backgroundColor: '#f8fafc',
      selection: true,
      preserveObjectStacking: true,
    });

    // Retina / HiDPI support
    const dpr = window.devicePixelRatio || 1;
    canvas.setDimensions(
      { width: CANVAS_WIDTH_PX * dpr, height: CANVAS_HEIGHT_PX * dpr },
      { backstoreOnly: true }
    );
    canvas.setDimensions(
      { width: CANVAS_WIDTH_PX, height: CANVAS_HEIGHT_PX },
      { cssOnly: true }
    );
    canvas.getContext().scale(dpr, dpr);

    fabricRef.current = canvas;
    setReady(true);

    return () => {
      canvas.dispose();
      fabricRef.current = null;
      initializedRef.current = false;
      setReady(false);
    };
  }, []);

  return { fabricRef, ready };
}

/**
 * Applies the shirt outline + clip path to the Fabric canvas.
 * Called whenever size, side, neckStyle, or sleeveStyle changes.
 */
export function applyShirtTemplate(fabricCanvas, size, side, neckStyle, sleeveStyle) {
  if (!fabricCanvas) return;

  const { path } = getShirtPath(size, side, neckStyle, sleeveStyle);

  // Remove previous shirt outline
  const existing = fabricCanvas.getObjects().find(o => o.name === '__shirt_outline__');
  if (existing) fabricCanvas.remove(existing);

  // Create shirt outline (visual background)
  const outline = new fabric.Path(path, {
    fill: SHIRT_FILL_COLOR,
    stroke: SHIRT_STROKE_COLOR,
    strokeWidth: SHIRT_STROKE_WIDTH,
    selectable: false,
    evented: false,
    hoverCursor: 'default',
    name: '__shirt_outline__',
  });

  fabricCanvas.add(outline);
  fabricCanvas.sendToBack(outline);

  // Apply as clip path so design elements stay inside the shirt
  const clipPath = new fabric.Path(path, {
    absolutePositioned: true,
    inverted: false,
    selectable: false,
    evented: false,
  });
  fabricCanvas.clipPath = clipPath;

  fabricCanvas.renderAll();
}

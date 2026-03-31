import { useEffect, useRef } from 'react';
import { useDesignStore } from '../store/designStore.js';
import { serializeFabricObject, elementToFabricObject } from '../utils/fabricHelpers.js';
import { getScaleFactor } from '../constants/measurements.js';

/**
 * Bidirectional sync between Fabric canvas and Zustand store.
 * - On side switch: serializes current canvas → store, clears, loads new side
 * - On size change: rescales all element positions proportionally
 * - On Fabric object:modified: updates element in store
 * - On selection change: updates selectedElementId in store
 * - On object:removed (via Delete key): removes element from store
 */
export function useDesignSync(fabricRef, ready) {
  const store = useDesignStore.getState;
  const prevSideRef = useRef(null);
  const prevSizeRef = useRef(null);
  const isSwitchingRef = useRef(false);

  // --- Side switching ---
  useEffect(() => {
    if (!ready || !fabricRef.current) return;
    const canvas = fabricRef.current;

    const unsubscribe = useDesignStore.subscribe(
      (state) => state.activeSide,
      async (newSide, oldSide) => {
        if (newSide === oldSide || isSwitchingRef.current) return;
        isSwitchingRef.current = true;

        // 1. Serialize current (old) side canvas → store
        const designElements = canvas
          .getObjects()
          .filter(o => o.name !== '__shirt_outline__')
          .map(serializeFabricObject)
          .filter(el => el && el.id);

        useDesignStore.getState().syncElementsFromCanvas(oldSide, designElements);

        // 2. Clear canvas (keep shirt outline)
        canvas
          .getObjects()
          .filter(o => o.name !== '__shirt_outline__')
          .forEach(o => canvas.remove(o));
        canvas.discardActiveObject();

        // 3. Load new side elements from store
        const newElements = useDesignStore.getState().design.elements[newSide];
        for (const el of newElements) {
          await elementToFabricObject(canvas, el);
        }

        canvas.renderAll();
        isSwitchingRef.current = false;
      }
    );

    return unsubscribe;
  }, [ready]);

  // --- Size change: rescale element positions proportionally ---
  useEffect(() => {
    if (!ready || !fabricRef.current) return;
    const canvas = fabricRef.current;

    const unsubscribe = useDesignStore.subscribe(
      (state) => state.design.size,
      (newSize, oldSize) => {
        if (newSize === oldSize || !oldSize) return;

        const oldScale = getScaleFactor(oldSize);
        const newScale = getScaleFactor(newSize);
        const ratio = newScale / oldScale;

        canvas.getObjects()
          .filter(o => o.name !== '__shirt_outline__')
          .forEach(obj => {
            obj.set({
              left: obj.left * ratio,
              top: obj.top * ratio,
              scaleX: (obj.scaleX || 1) * ratio,
              scaleY: (obj.scaleY || 1) * ratio,
            });
            obj.setCoords();
          });

        canvas.renderAll();
      }
    );

    return unsubscribe;
  }, [ready]);

  // --- Fabric event listeners ---
  useEffect(() => {
    if (!ready || !fabricRef.current) return;
    const canvas = fabricRef.current;

    const onModified = (e) => {
      const obj = e.target;
      if (!obj || obj.name === '__shirt_outline__') return;
      const id = obj.data?.id;
      if (!id) return;

      const updates = {
        fabricProps: {
          left: obj.left,
          top: obj.top,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          angle: obj.angle,
          originX: obj.originX,
          originY: obj.originY,
        },
      };

      // For text, also capture current text content
      if (obj.type === 'i-text' || obj.type === 'text') {
        updates.text = obj.text;
      }

      useDesignStore.getState().updateElement(id, updates);
    };

    const onSelectionCreated = (e) => {
      const obj = e.selected?.[0];
      if (obj && obj.name !== '__shirt_outline__') {
        useDesignStore.getState().setSelectedElementId(obj.data?.id ?? null);
      }
    };

    const onSelectionUpdated = (e) => {
      const obj = e.selected?.[0];
      if (obj && obj.name !== '__shirt_outline__') {
        useDesignStore.getState().setSelectedElementId(obj.data?.id ?? null);
      }
    };

    const onSelectionCleared = () => {
      useDesignStore.getState().setSelectedElementId(null);
    };

    const onObjectRemoved = (e) => {
      const obj = e.target;
      if (!obj || obj.name === '__shirt_outline__') return;
      const id = obj.data?.id;
      if (id) {
        useDesignStore.getState().removeElement(id);
      }
    };

    // Delete key removes selected object
    const onKeyDown = (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') &&
          document.activeElement.tagName !== 'INPUT' &&
          document.activeElement.tagName !== 'TEXTAREA') {
        const active = canvas.getActiveObject();
        if (active && active.name !== '__shirt_outline__') {
          // For IText in editing mode, don't delete the object
          if (active.type === 'i-text' && active.isEditing) return;
          canvas.remove(active);
          canvas.discardActiveObject();
          canvas.renderAll();
        }
      }
    };

    canvas.on('object:modified', onModified);
    canvas.on('selection:created', onSelectionCreated);
    canvas.on('selection:updated', onSelectionUpdated);
    canvas.on('selection:cleared', onSelectionCleared);
    canvas.on('object:removed', onObjectRemoved);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      canvas.off('object:modified', onModified);
      canvas.off('selection:created', onSelectionCreated);
      canvas.off('selection:updated', onSelectionUpdated);
      canvas.off('selection:cleared', onSelectionCleared);
      canvas.off('object:removed', onObjectRemoved);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [ready]);
}

/**
 * Serialize all current canvas elements (excluding shirt outline).
 */
export function serializeCanvas(canvas) {
  return canvas
    .getObjects()
    .filter(o => o.name !== '__shirt_outline__')
    .map(serializeFabricObject)
    .filter(el => el && el.id);
}

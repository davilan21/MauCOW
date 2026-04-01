import React from 'react';
import { useDesignStore } from '../../store/designStore.js';
import { useCanvas } from '../canvas/DesignCanvas.jsx';
import clsx from 'clsx';

export default function LayerList() {
  const { fabricRef } = useCanvas();
  const activeSide = useDesignStore(s => s.activeSide);
  const elements = useDesignStore(s => s.design.elements[s.activeSide]);
  const selectedId = useDesignStore(s => s.selectedElementId);
  const setSelectedId = useDesignStore(s => s.setSelectedElementId);
  const removeElement = useDesignStore(s => s.removeElement);

  if (elements.length === 0) {
    return (
      <div className="panel-section">
        <span className="panel-label">Capas</span>
        <p className="text-xs text-slate-400 text-center py-3">Sin elementos</p>
      </div>
    );
  }

  const selectOnCanvas = (id) => {
    setSelectedId(id);
    if (!fabricRef?.current) return;
    const obj = fabricRef.current.getObjects().find(o => o.data?.id === id);
    if (obj) {
      fabricRef.current.setActiveObject(obj);
      fabricRef.current.renderAll();
    }
  };

  const deleteElement = (e, id) => {
    e.stopPropagation();
    if (!fabricRef?.current) return;
    const obj = fabricRef.current.getObjects().find(o => o.data?.id === id);
    if (obj) {
      fabricRef.current.remove(obj);
      fabricRef.current.discardActiveObject();
      fabricRef.current.renderAll();
    }
    removeElement(id);
  };

  const elementLabel = (el) => {
    if (el.type === 'text') return el.text?.slice(0, 18) || 'Texto';
    if (el.type === 'logo') return 'Logo';
    return 'Imagen';
  };

  const elementIcon = (type) => {
    if (type === 'text') return 'T';
    if (type === 'logo') return '\u2605';
    return '\u25A0';
  };

  return (
    <div className="panel-section">
      <span className="panel-label">Capas ({elements.length})</span>
      <div className="space-y-1 max-h-40 overflow-y-auto">
        {[...elements].reverse().map((el) => (
          <div
            key={el.id}
            onClick={() => selectOnCanvas(el.id)}
            className={clsx(
              'flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer text-sm transition-colors',
              selectedId === el.id
                ? 'bg-brand-100 text-brand-700'
                : 'hover:bg-slate-100 text-slate-600'
            )}
          >
            <span className="text-base w-5 text-center select-none">{elementIcon(el.type)}</span>
            <span className="flex-1 truncate">{elementLabel(el)}</span>
            <button
              onClick={(e) => deleteElement(e, el.id)}
              className="text-slate-300 hover:text-red-400 transition-colors text-lg leading-none"
              title="Eliminar"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

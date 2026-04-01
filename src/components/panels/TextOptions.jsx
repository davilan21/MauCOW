import React from 'react';
import { useDesignStore } from '../../store/designStore.js';
import { useCanvas } from '../canvas/DesignCanvas.jsx';

const FONTS = ['Arial', 'Georgia', 'Verdana', 'Courier New', 'Times New Roman', 'Impact', 'Trebuchet MS'];

export default function TextOptions() {
  const { fabricRef } = useCanvas();
  const selectedId = useDesignStore(s => s.selectedElementId);
  const activeSide = useDesignStore(s => s.activeSide);
  const elements = useDesignStore(s => s.design.elements[s.activeSide]);
  const updateElement = useDesignStore(s => s.updateElement);

  const selectedEl = elements.find(e => e.id === selectedId);
  if (!selectedEl || selectedEl.type !== 'text') return null;

  const getFabricObj = () => {
    if (!fabricRef?.current) return null;
    return fabricRef.current.getObjects().find(o => o.data?.id === selectedId);
  };

  const applyProp = (props) => {
    updateElement(selectedId, props);
    const obj = getFabricObj();
    if (obj) {
      obj.set(props);
      fabricRef.current.renderAll();
    }
  };

  return (
    <div className="panel-section">
      <span className="panel-label">Opciones de Texto</span>
      <div className="space-y-3">
        {/* Text content */}
        <div>
          <label className="text-xs text-slate-500 block mb-1">Texto</label>
          <input
            type="text"
            value={selectedEl.text}
            onChange={(e) => applyProp({ text: e.target.value })}
            className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Font family */}
        <div>
          <label className="text-xs text-slate-500 block mb-1">Fuente</label>
          <select
            value={selectedEl.fontFamily}
            onChange={(e) => applyProp({ fontFamily: e.target.value })}
            className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:border-brand-500"
          >
            {FONTS.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>

        {/* Font size */}
        <div>
          <label className="text-xs text-slate-500 block mb-1">
            Tamaño: {selectedEl.fontSize}px
          </label>
          <input
            type="range"
            min="8"
            max="120"
            value={selectedEl.fontSize}
            onChange={(e) => applyProp({ fontSize: parseInt(e.target.value) })}
            className="w-full accent-brand-600"
          />
        </div>

        {/* Color */}
        <div>
          <label className="text-xs text-slate-500 block mb-1">Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={selectedEl.fill}
              onChange={(e) => applyProp({ fill: e.target.value })}
              className="w-8 h-8 rounded cursor-pointer border border-slate-200"
            />
            <span className="text-sm text-slate-600 font-mono">{selectedEl.fill}</span>
          </div>
        </div>

        {/* Bold / Italic */}
        <div className="flex gap-2">
          <button
            onClick={() => applyProp({ fontWeight: selectedEl.fontWeight === 'bold' ? 'normal' : 'bold' })}
            className={`flex-1 py-1.5 rounded-md text-sm font-bold transition-colors ${
              selectedEl.fontWeight === 'bold'
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            N
          </button>
          <button
            onClick={() => applyProp({ fontStyle: selectedEl.fontStyle === 'italic' ? 'normal' : 'italic' })}
            className={`flex-1 py-1.5 rounded-md text-sm italic transition-colors ${
              selectedEl.fontStyle === 'italic'
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            I
          </button>
        </div>

        {/* Alignment */}
        <div className="flex gap-1">
          {['left', 'center', 'right'].map(align => (
            <button
              key={align}
              onClick={() => applyProp({ textAlign: align })}
              className={`flex-1 py-1.5 rounded-md text-xs transition-colors ${
                selectedEl.textAlign === align
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {align === 'left' ? '⬅' : align === 'center' ? '⬛' : '➡'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useDesignStore } from '../../store/designStore.js';

export default function Toolbar({ onExport, onHelp }) {
  const name = useDesignStore(s => s.design.name);
  const setDesignName = useDesignStore(s => s.setDesignName);
  const undo = useDesignStore(s => s.undo);
  const redo = useDesignStore(s => s.redo);
  const canUndo = useDesignStore(s => s.design.activeHistory.past.length > 0);
  const canRedo = useDesignStore(s => s.design.activeHistory.future.length > 0);

  const [editing, setEditing] = useState(false);

  const handleSaveJSON = () => {
    const design = useDesignStore.getState().design;
    const json = JSON.stringify(design, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${design.name.replace(/\s+/g, '_')}.maucow.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const design = JSON.parse(ev.target.result);
        useDesignStore.getState().loadDesign(design);
      } catch {
        alert('Archivo de diseño inválido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-3 shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-2 mr-2">
        <div className="w-7 h-7 bg-brand-600 rounded-md flex items-center justify-center">
          <span className="text-white text-xs font-black">MC</span>
        </div>
        <span className="font-bold text-slate-800 text-sm hidden sm:block">MauCOW</span>
      </div>

      {/* Design name */}
      <div className="flex items-center gap-1">
        {editing ? (
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setDesignName(e.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => { if (e.key === 'Enter') setEditing(false); }}
            className="border border-brand-400 rounded px-2 py-1 text-sm focus:outline-none w-48"
          />
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="text-slate-700 font-medium text-sm hover:text-brand-600 transition-colors"
            title="Click para editar nombre"
          >
            {name}
          </button>
        )}
      </div>

      <div className="flex-1" />

      {/* Undo / Redo */}
      <div className="flex gap-1">
        <button
          onClick={undo}
          disabled={!canUndo}
          className="btn-ghost disabled:opacity-30"
          title="Deshacer (Ctrl+Z)"
        >
          <UndoIcon />
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          className="btn-ghost disabled:opacity-30"
          title="Rehacer (Ctrl+Y)"
        >
          <RedoIcon />
        </button>
      </div>

      {/* Save / Load */}
      <div className="flex gap-1">
        <button onClick={handleSaveJSON} className="btn-ghost text-sm" title="Guardar diseño">
          Guardar
        </button>
        <label className="btn-ghost text-sm cursor-pointer" title="Cargar diseño">
          Cargar
          <input type="file" accept=".json" className="hidden" onChange={handleLoadJSON} />
        </label>
      </div>

      {/* Help */}
      <button
        onClick={onHelp}
        className="btn-ghost text-sm"
        title="Cómo usar MauCOW"
      >
        ?
      </button>

      {/* Export */}
      <button
        onClick={onExport}
        className="btn-primary text-sm"
      >
        Exportar
      </button>
    </header>
  );
}

function UndoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.5 8c-2.65 0-5.05 1-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"/>
    </svg>
  );
}

function RedoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.4 10.6C16.55 9 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z"/>
    </svg>
  );
}

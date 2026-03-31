import React from 'react';
import { useDesignStore } from '../../store/designStore.js';
import { SIZES, MEASUREMENTS_CM } from '../../constants/measurements.js';
import clsx from 'clsx';

export default function SizeSelector() {
  const size = useDesignStore(s => s.design.size);
  const setSize = useDesignStore(s => s.setSize);
  const m = MEASUREMENTS_CM[size];

  return (
    <div className="panel-section">
      <span className="panel-label">Talla</span>
      <div className="flex gap-1 flex-wrap mb-3">
        {SIZES.map((s) => (
          <button
            key={s}
            onClick={() => setSize(s)}
            className={clsx(
              'w-10 h-9 rounded-md text-sm font-semibold transition-colors duration-150',
              size === s
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            )}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1 text-xs text-slate-500">
        <div className="bg-slate-50 rounded p-1.5">
          <span className="text-slate-400">Pecho</span>
          <div className="font-semibold text-slate-700">{m.chest} cm</div>
        </div>
        <div className="bg-slate-50 rounded p-1.5">
          <span className="text-slate-400">Largo</span>
          <div className="font-semibold text-slate-700">{m.length} cm</div>
        </div>
        <div className="bg-slate-50 rounded p-1.5">
          <span className="text-slate-400">Hombro</span>
          <div className="font-semibold text-slate-700">{m.shoulder} cm</div>
        </div>
        <div className="bg-slate-50 rounded p-1.5">
          <span className="text-slate-400">Manga</span>
          <div className="font-semibold text-slate-700">{m.sleeve} cm</div>
        </div>
      </div>
    </div>
  );
}

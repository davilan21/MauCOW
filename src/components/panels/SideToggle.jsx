import React from 'react';
import { useDesignStore } from '../../store/designStore.js';
import clsx from 'clsx';

export default function SideToggle() {
  const activeSide = useDesignStore(s => s.activeSide);
  const setActiveSide = useDesignStore(s => s.setActiveSide);

  return (
    <div className="panel-section">
      <span className="panel-label">Vista</span>
      <div className="flex rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
        {['front', 'back'].map((side) => (
          <button
            key={side}
            onClick={() => setActiveSide(side)}
            className={clsx(
              'flex-1 py-2 text-sm font-medium transition-colors duration-150',
              activeSide === side
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            {side === 'front' ? 'Frente' : 'Espalda'}
          </button>
        ))}
      </div>
    </div>
  );
}

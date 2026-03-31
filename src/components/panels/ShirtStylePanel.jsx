import React from 'react';
import { useDesignStore } from '../../store/designStore.js';
import { NECK_STYLES, SLEEVE_STYLES, PRODUCTION_TYPES } from '../../constants/patternConfig.js';
import clsx from 'clsx';

function OptionGroup({ label, options, value, onChange }) {
  return (
    <div className="mb-3 last:mb-0">
      <span className="text-xs text-slate-400 block mb-1.5">{label}</span>
      <div className="flex gap-1 flex-wrap">
        {Object.entries(options).map(([key, name]) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={clsx(
              'px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
              value === key
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            )}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ShirtStylePanel() {
  const neckStyle = useDesignStore(s => s.design.neckStyle);
  const sleeveStyle = useDesignStore(s => s.design.sleeveStyle);
  const productionType = useDesignStore(s => s.design.productionType);
  const setNeckStyle = useDesignStore(s => s.setNeckStyle);
  const setSleeveStyle = useDesignStore(s => s.setSleeveStyle);
  const setProductionType = useDesignStore(s => s.setProductionType);

  return (
    <div className="panel-section">
      <span className="panel-label">Estilo de Camiseta</span>
      <OptionGroup label="Cuello" options={NECK_STYLES} value={neckStyle} onChange={setNeckStyle} />
      <OptionGroup label="Mangas" options={SLEEVE_STYLES} value={sleeveStyle} onChange={setSleeveStyle} />
      <OptionGroup label="Producción" options={PRODUCTION_TYPES} value={productionType} onChange={setProductionType} />
    </div>
  );
}

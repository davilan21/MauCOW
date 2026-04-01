import React, { useEffect } from 'react';
import { useDesignStore } from '../../store/designStore.js';
import { useCanvas } from '../canvas/DesignCanvas.jsx';
import { useExport } from '../../hooks/useExport.js';
import PatternPreview from '../panels/PatternPreview.jsx';
import { PRODUCTION_TYPES, NECK_STYLES, SLEEVE_STYLES } from '../../constants/patternConfig.js';

export default function ExportModal({ onClose }) {
  const { fabricRef } = useCanvas();
  const design = useDesignStore(s => s.design);
  const { handleExportSVG, handleExportPDF, loading, error } = useExport(fabricRef);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSVG = async () => {
    await handleExportSVG();
  };

  const handlePDF = async () => {
    await handleExportPDF();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Exportar para Producción</h2>
            <p className="text-sm text-slate-500">
              {design.name} — Talla {design.size} — {PRODUCTION_TYPES[design.productionType]}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Design summary */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex gap-4 text-sm text-slate-600">
          <span><strong>Cuello:</strong> {NECK_STYLES[design.neckStyle]}</span>
          <span><strong>Mangas:</strong> {SLEEVE_STYLES[design.sleeveStyle]}</span>
          <span><strong>Frente:</strong> {design.elements.front.length} elemento(s)</span>
          <span><strong>Espalda:</strong> {design.elements.back.length} elemento(s)</span>
        </div>

        {/* Pattern preview */}
        <div className="flex-1 overflow-auto p-6">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Vista previa de piezas de patronaje
          </h3>
          <PatternPreview />
        </div>

        {/* Error */}
        {error && (
          <div className="mx-6 mb-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Footer actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-white">
          <div className="text-xs text-slate-400">
            Incluye: línea de corte (rojo) · costura 1cm (azul) · sangrado 3mm (verde) · hilo
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              onClick={handleSVG}
              disabled={loading}
              className="btn-secondary flex items-center gap-2"
            >
              <SVGIcon />
              {loading ? 'Exportando...' : 'Exportar SVG'}
            </button>
            <button
              onClick={handlePDF}
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              <PDFIcon />
              {loading ? 'Exportando...' : 'Exportar PDF'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SVGIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z"/>
    </svg>
  );
}

function PDFIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7H20.5v1.5zM9 9.5h1v-1H9v1zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z"/>
    </svg>
  );
}

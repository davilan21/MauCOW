import { useState } from 'react';
import { useDesignStore } from '../store/designStore.js';
import { exportDesignSVG, downloadSVG } from '../utils/svgExporter.js';
import { exportDesignPDF } from '../utils/pdfExporter.js';
import { serializeCanvas } from './useDesignSync.js';

export function useExport(fabricRef) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Before exporting, ensure the current canvas state is synced to the store.
   */
  const syncCurrentCanvas = () => {
    if (!fabricRef?.current) return;
    const canvas = fabricRef.current;
    const activeSide = useDesignStore.getState().activeSide;
    const elements = serializeCanvas(canvas);
    useDesignStore.getState().syncElementsFromCanvas(activeSide, elements);
  };

  const handleExportSVG = async () => {
    setLoading(true);
    setError(null);
    try {
      syncCurrentCanvas();
      const design = useDesignStore.getState().design;
      const svgString = exportDesignSVG(design);
      const filename = `${design.name.replace(/\s+/g, '_')}_${design.size}.svg`;
      downloadSVG(svgString, filename);
    } catch (err) {
      console.error('SVG export error:', err);
      setError('Error al exportar SVG. Intente de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = async () => {
    setLoading(true);
    setError(null);
    try {
      syncCurrentCanvas();
      const design = useDesignStore.getState().design;
      await exportDesignPDF(design);
    } catch (err) {
      console.error('PDF export error:', err);
      setError('Error al exportar PDF. Intente de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return { handleExportSVG, handleExportPDF, loading, error };
}

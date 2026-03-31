// Production pattern configuration constants
export const PATTERN_CONFIG = {
  seamAllowance_cm: 1.0,   // 1cm seam allowance (sewn inside)
  bleed_mm: 3.0,           // 3mm bleed (outside cut line, for sublimation)
  grainLineColor: '#1a1a1a',
  cuttingLineColor: '#e11d48',   // red
  seamLineColor: '#2563eb',      // blue dashed
  bleedLineColor: '#16a34a',     // green dashed
  labelFontSize_pt: 10,
  markLineWidth_pt: 0.5,
  // Export DPI
  exportDPI: 72,
};

// Fabric.js canvas background color for the shirt shape
export const SHIRT_FILL_COLOR = '#e8edf2';
export const SHIRT_STROKE_COLOR = '#94a3b8';
export const SHIRT_STROKE_WIDTH = 1.5;

// Production type labels
export const PRODUCTION_TYPES = {
  sublimation: 'Sublimación',
  screen: 'Serigrafía',
  digital_cut: 'Corte Digital',
};

// Neck style labels
export const NECK_STYLES = {
  'v-neck': 'Cuello V',
  crew: 'Cuello Redondo',
};

// Sleeve style labels
export const SLEEVE_STYLES = {
  sleeveless: 'Sin Mangas',
  short: 'Manga Corta',
};

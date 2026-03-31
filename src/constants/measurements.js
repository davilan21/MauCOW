// Real-world measurements for athletic tennis shirts (in cm)
export const MEASUREMENTS_CM = {
  S:   { chest: 88,  length: 68, shoulder: 40, sleeve: 19 },
  M:   { chest: 96,  length: 70, shoulder: 43, sleeve: 20 },
  L:   { chest: 104, length: 72, shoulder: 46, sleeve: 21 },
  XL:  { chest: 112, length: 74, shoulder: 49, sleeve: 22 },
  XXL: { chest: 120, length: 76, shoulder: 52, sleeve: 23 },
};

export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

// Canvas dimensions in pixels
export const CANVAS_WIDTH_PX = 600;
export const CANVAS_HEIGHT_PX = 720;

// Working area width (leaves 20px margin each side)
export const WORKING_WIDTH_PX = 560;

// Returns how many pixels = 1 cm for a given size
// Chest is the full circumference; front panel = half chest
export function getScaleFactor(size) {
  const chest = MEASUREMENTS_CM[size].chest;
  return WORKING_WIDTH_PX / chest;
}

// Returns derived pixel dimensions for a given size
export function getPixelMeasurements(size) {
  const m = MEASUREMENTS_CM[size];
  const scale = getScaleFactor(size);
  return {
    chest:    m.chest    * scale,
    length:   m.length   * scale,
    shoulder: m.shoulder * scale,
    sleeve:   m.sleeve   * scale,
    scale,
  };
}

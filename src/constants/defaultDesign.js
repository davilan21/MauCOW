import { v4 as uuidv4 } from 'uuid';

export function createDefaultDesign(overrides = {}) {
  return {
    id: uuidv4(),
    name: 'Mi Camiseta',
    size: 'M',
    productionType: 'sublimation',
    neckStyle: 'v-neck',
    sleeveStyle: 'short',
    elements: {
      front: [],
      back: [],
    },
    activeHistory: {
      past: [],
      future: [],
    },
    ...overrides,
  };
}

export function createTextElement(overrides = {}) {
  return {
    id: uuidv4(),
    type: 'text',
    fabricProps: {
      left: 300,
      top: 360,
      scaleX: 1,
      scaleY: 1,
      angle: 0,
      originX: 'center',
      originY: 'center',
    },
    text: 'Texto',
    fontFamily: 'Arial',
    fontSize: 28,
    fill: '#ffffff',
    fontWeight: 'bold',
    fontStyle: 'normal',
    textAlign: 'center',
    ...overrides,
  };
}

export function createImageElement(src, overrides = {}) {
  return {
    id: uuidv4(),
    type: 'image',
    fabricProps: {
      left: 300,
      top: 300,
      scaleX: 1,
      scaleY: 1,
      angle: 0,
      originX: 'center',
      originY: 'center',
    },
    src,
    originalWidth: 0,
    originalHeight: 0,
    ...overrides,
  };
}

export function createLogoElement(src, overrides = {}) {
  return {
    id: uuidv4(),
    type: 'logo',
    fabricProps: {
      left: 300,
      top: 200,
      scaleX: 1,
      scaleY: 1,
      angle: 0,
      originX: 'center',
      originY: 'center',
    },
    src,
    originalWidth: 0,
    originalHeight: 0,
    ...overrides,
  };
}

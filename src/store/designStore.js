import { create } from 'zustand';
import { createDefaultDesign } from '../constants/defaultDesign.js';

export const useDesignStore = create((set, get) => ({
  design: createDefaultDesign(),
  activeSide: 'front',
  selectedElementId: null,

  // --- Design config ---
  setDesignName: (name) => set(state => ({
    design: { ...state.design, name },
  })),

  setSize: (size) => set(state => ({
    design: { ...state.design, size },
  })),

  setProductionType: (productionType) => set(state => ({
    design: { ...state.design, productionType },
  })),

  setNeckStyle: (neckStyle) => set(state => ({
    design: { ...state.design, neckStyle },
  })),

  setSleeveStyle: (sleeveStyle) => set(state => ({
    design: { ...state.design, sleeveStyle },
  })),

  // --- Side switching ---
  setActiveSide: (side) => {
    set({ activeSide: side, selectedElementId: null });
  },

  // --- Elements ---
  addElement: (element) => set(state => {
    const side = state.activeSide;
    return {
      design: {
        ...state.design,
        elements: {
          ...state.design.elements,
          [side]: [...state.design.elements[side], element],
        },
      },
    };
  }),

  updateElement: (id, updates) => set(state => {
    const side = state.activeSide;
    return {
      design: {
        ...state.design,
        elements: {
          ...state.design.elements,
          [side]: state.design.elements[side].map(el =>
            el.id === id ? { ...el, ...updates } : el
          ),
        },
      },
    };
  }),

  removeElement: (id) => set(state => {
    const side = state.activeSide;
    return {
      design: {
        ...state.design,
        elements: {
          ...state.design.elements,
          [side]: state.design.elements[side].filter(el => el.id !== id),
        },
      },
    };
  }),

  // Sync all elements for a side from canvas serialization
  syncElementsFromCanvas: (side, elements) => set(state => ({
    design: {
      ...state.design,
      elements: { ...state.design.elements, [side]: elements },
    },
  })),

  // Reorder elements (layer list drag)
  reorderElements: (side, fromIndex, toIndex) => set(state => {
    const els = [...state.design.elements[side]];
    const [moved] = els.splice(fromIndex, 1);
    els.splice(toIndex, 0, moved);
    return {
      design: {
        ...state.design,
        elements: { ...state.design.elements, [side]: els },
      },
    };
  }),

  setSelectedElementId: (id) => set({ selectedElementId: id }),

  // --- History ---
  pushHistory: () => set(state => {
    const snapshot = {
      ...state.design,
      activeHistory: { past: [], future: [] }, // don't nest history in snapshot
    };
    return {
      design: {
        ...state.design,
        activeHistory: {
          past: [...state.design.activeHistory.past.slice(-20), snapshot],
          future: [],
        },
      },
    };
  }),

  undo: () => set(state => {
    const past = [...state.design.activeHistory.past];
    if (!past.length) return {};
    const prev = past.pop();
    return {
      design: {
        ...prev,
        activeHistory: {
          past,
          future: [
            {
              ...state.design,
              activeHistory: { past: [], future: [] },
            },
            ...state.design.activeHistory.future,
          ],
        },
      },
    };
  }),

  redo: () => set(state => {
    const future = [...state.design.activeHistory.future];
    if (!future.length) return {};
    const next = future.shift();
    return {
      design: {
        ...next,
        activeHistory: {
          past: [
            ...state.design.activeHistory.past,
            {
              ...state.design,
              activeHistory: { past: [], future: [] },
            },
          ],
          future,
        },
      },
    };
  }),

  // Load a saved design from JSON
  loadDesign: (design) => set({ design, activeSide: 'front', selectedElementId: null }),

  // Reset to default
  resetDesign: () => set({
    design: createDefaultDesign(),
    activeSide: 'front',
    selectedElementId: null,
  }),
}));

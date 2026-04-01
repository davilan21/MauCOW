import React, { useRef } from 'react';
import { useDesignStore } from '../../store/designStore.js';
import { createTextElement, createImageElement, createLogoElement } from '../../constants/defaultDesign.js';
import {
  addTextToCanvas,
  addImageToCanvas,
  addSVGLogoToCanvas,
  fileToDataURL,
  fileToText,
} from '../../utils/fabricHelpers.js';
import { useCanvas } from '../canvas/DesignCanvas.jsx';

export default function ElementPanel() {
  const { fabricRef, ready } = useCanvas();
  const addElement = useDesignStore(s => s.addElement);
  const imageInputRef = useRef(null);
  const logoInputRef = useRef(null);

  const handleAddText = () => {
    if (!ready || !fabricRef?.current) return;
    const element = createTextElement({
      fabricProps: { left: 300, top: 360, scaleX: 1, scaleY: 1, angle: 0, originX: 'center', originY: 'center' },
    });
    addElement(element);
    addTextToCanvas(fabricRef.current, element);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !ready || !fabricRef?.current) return;
    e.target.value = '';

    const src = await fileToDataURL(file);
    const element = createImageElement(src);
    addElement(element);
    await addImageToCanvas(fabricRef.current, element);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !ready || !fabricRef?.current) return;
    e.target.value = '';

    let src;
    if (file.type === 'image/svg+xml' || file.name.endsWith('.svg')) {
      src = await fileToText(file);
      const element = createLogoElement(src);
      addElement(element);
      await addSVGLogoToCanvas(fabricRef.current, element);
    } else {
      src = await fileToDataURL(file);
      const element = createLogoElement(src);
      addElement(element);
      await addImageToCanvas(fabricRef.current, element);
    }
  };

  return (
    <div className="panel-section">
      <span className="panel-label">Agregar Elementos</span>
      <div className="flex flex-col gap-2">
        <button
          onClick={handleAddText}
          className="btn-secondary text-sm flex items-center gap-2 justify-center"
        >
          <TextIcon />
          Agregar Texto
        </button>

        <button
          onClick={() => imageInputRef.current?.click()}
          className="btn-secondary text-sm flex items-center gap-2 justify-center"
        >
          <ImageIcon />
          Subir Imagen
        </button>

        <button
          onClick={() => logoInputRef.current?.click()}
          className="btn-secondary text-sm flex items-center gap-2 justify-center"
        >
          <LogoIcon />
          Subir Logo (SVG/PNG)
        </button>

        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
        <input
          ref={logoInputRef}
          type="file"
          accept="image/svg+xml,image/png,image/jpeg"
          className="hidden"
          onChange={handleLogoUpload}
        />
      </div>
    </div>
  );
}

function TextIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M5 4v3h5.5v12h3V7H19V4z"/>
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
    </svg>
  );
}

function LogoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
    </svg>
  );
}

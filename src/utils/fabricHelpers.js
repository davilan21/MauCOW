import { fabric } from 'fabric';

/**
 * Adds a text element to the Fabric canvas.
 */
export function addTextToCanvas(canvas, element) {
  const text = new fabric.IText(element.text, {
    left: element.fabricProps.left,
    top: element.fabricProps.top,
    fontFamily: element.fontFamily,
    fontSize: element.fontSize,
    fill: element.fill,
    fontWeight: element.fontWeight,
    fontStyle: element.fontStyle,
    textAlign: element.textAlign,
    originX: 'center',
    originY: 'center',
    data: { id: element.id, type: element.type },
    cornerSize: 10,
    transparentCorners: false,
    cornerColor: '#0ea5e9',
    borderColor: '#0ea5e9',
  });

  canvas.add(text);
  canvas.setActiveObject(text);
  canvas.renderAll();
  return text;
}

/**
 * Adds an image element to the Fabric canvas from a data URI.
 */
export function addImageToCanvas(canvas, element) {
  return new Promise((resolve, reject) => {
    fabric.Image.fromURL(
      element.src,
      (img) => {
        if (!img) {
          reject(new Error('Could not load image'));
          return;
        }
        img.set({
          left: element.fabricProps.left,
          top: element.fabricProps.top,
          originX: 'center',
          originY: 'center',
          data: { id: element.id, type: element.type },
          cornerSize: 10,
          transparentCorners: false,
          cornerColor: '#0ea5e9',
          borderColor: '#0ea5e9',
        });

        // Scale down if too large
        const maxDim = 220;
        if (img.width > maxDim || img.height > maxDim) {
          const scale = maxDim / Math.max(img.width, img.height);
          img.scale(scale);
        }

        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.renderAll();
        resolve(img);
      },
      { crossOrigin: 'anonymous' }
    );
  });
}

/**
 * Adds an SVG logo to the canvas using fabric.loadSVGFromString.
 */
export function addSVGLogoToCanvas(canvas, element) {
  return new Promise((resolve) => {
    fabric.loadSVGFromString(element.src, (objects, options) => {
      const group = fabric.util.groupSVGElements(objects, options);
      group.set({
        left: element.fabricProps.left,
        top: element.fabricProps.top,
        originX: 'center',
        originY: 'center',
        data: { id: element.id, type: element.type },
        cornerSize: 10,
        transparentCorners: false,
        cornerColor: '#0ea5e9',
        borderColor: '#0ea5e9',
      });

      const maxDim = 180;
      const w = group.width || 100;
      const h = group.height || 100;
      if (w > maxDim || h > maxDim) {
        const scale = maxDim / Math.max(w, h);
        group.scale(scale);
      }

      canvas.add(group);
      canvas.setActiveObject(group);
      canvas.renderAll();
      resolve(group);
    });
  });
}

/**
 * Restores a stored element back to a Fabric object on the canvas.
 */
export async function elementToFabricObject(canvas, element) {
  if (element.type === 'text') {
    return addTextToCanvas(canvas, element);
  } else if (element.type === 'logo' && element.src.trim().startsWith('<svg')) {
    return addSVGLogoToCanvas(canvas, element);
  } else {
    return addImageToCanvas(canvas, element);
  }
}

/**
 * Serializes a Fabric object to a plain DesignElement.
 */
export function serializeFabricObject(fabricObj) {
  const base = {
    id: fabricObj.data?.id,
    type: fabricObj.data?.type ?? inferType(fabricObj),
    fabricProps: {
      left: fabricObj.left,
      top: fabricObj.top,
      scaleX: fabricObj.scaleX,
      scaleY: fabricObj.scaleY,
      angle: fabricObj.angle,
      originX: fabricObj.originX,
      originY: fabricObj.originY,
    },
  };

  const t = fabricObj.type;
  if (t === 'i-text' || t === 'text') {
    return {
      ...base,
      type: 'text',
      text: fabricObj.text,
      fontFamily: fabricObj.fontFamily,
      fontSize: fabricObj.fontSize,
      fill: fabricObj.fill,
      fontWeight: fabricObj.fontWeight,
      fontStyle: fabricObj.fontStyle,
      textAlign: fabricObj.textAlign,
    };
  } else if (t === 'image') {
    return {
      ...base,
      src: fabricObj.getSrc ? fabricObj.getSrc() : fabricObj._element?.src ?? '',
      originalWidth: fabricObj.width,
      originalHeight: fabricObj.height,
    };
  } else {
    // SVG group or other
    return {
      ...base,
      src: fabricObj.data?.src ?? '',
      originalWidth: fabricObj.width,
      originalHeight: fabricObj.height,
    };
  }
}

function inferType(fabricObj) {
  const t = fabricObj.type;
  if (t === 'i-text' || t === 'text') return 'text';
  if (t === 'image') return 'image';
  return 'logo';
}

/**
 * Reads a File as a data URI (base64).
 */
export function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Reads an SVG File as plain text.
 */
export function fileToText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

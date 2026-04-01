import React, { useState } from 'react';
import clsx from 'clsx';

const STEPS = [
  {
    title: 'Bienvenido a MauCOW',
    subtitle: 'Diseñador de camisetas de tenis',
    icon: '👕',
    content: (
      <div className="space-y-3 text-slate-600 text-sm">
        <p>
          MauCOW te permite diseñar camisetas atléticas de tenis y exportar los archivos
          listos para producción con todas las marcas de corte y costura.
        </p>
        <div className="grid grid-cols-2 gap-3 mt-4">
          {[
            { icon: '✏️', label: 'Diseñar', desc: 'Texto, imágenes y logos' },
            { icon: '📐', label: 'Patronaje', desc: 'Marcas de producción' },
            { icon: '📏', label: 'Tallas', desc: 'S hasta XXL con medidas reales' },
            { icon: '📄', label: 'Exportar', desc: 'SVG y PDF vectorial' },
          ].map(f => (
            <div key={f.label} className="flex gap-2 items-start bg-slate-50 rounded-lg p-3">
              <span className="text-lg">{f.icon}</span>
              <div>
                <div className="font-semibold text-slate-700 text-xs">{f.label}</div>
                <div className="text-xs text-slate-500">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: 'Configura tu camiseta',
    subtitle: 'Panel izquierdo — Opciones de estilo',
    icon: '⚙️',
    content: (
      <div className="space-y-4 text-sm text-slate-600">
        <Step number="1" title="Selecciona la Vista">
          Cambia entre <strong>Frente</strong> y <strong>Espalda</strong> para diseñar cada lado
          de forma independiente. Tus elementos se guardan por separado en cada vista.
        </Step>
        <Step number="2" title="Elige la Talla">
          Selecciona entre <strong>S / M / L / XL / XXL</strong>. La silueta se actualizará
          con las medidas reales (pecho, largo, hombro, manga).
        </Step>
        <Step number="3" title="Estilo de Camiseta">
          Configura el <strong>tipo de cuello</strong> (V o Redondo) y las{' '}
          <strong>mangas</strong> (cortas o sin mangas). También elige el tipo de producción
          (sublimación, serigrafía o corte digital).
        </Step>
      </div>
    ),
  },
  {
    title: 'Agrega elementos al diseño',
    subtitle: 'Texto, imágenes y logos',
    icon: '🎨',
    content: (
      <div className="space-y-4 text-sm text-slate-600">
        <Step number="1" title="Agregar Texto">
          Haz click en <strong>Agregar Texto</strong>. Aparecerá un texto en el centro de la
          camiseta. Selecciónalo para cambiar fuente, tamaño, color, negrita e itálica en el
          panel de opciones.
        </Step>
        <Step number="2" title="Subir Imagen">
          Haz click en <strong>Subir Imagen</strong> y selecciona un PNG o JPG desde tu
          computador. La imagen aparecerá en la camiseta, lista para mover y redimensionar.
        </Step>
        <Step number="3" title="Subir Logo (SVG)">
          Para logos vectoriales, usa <strong>Subir Logo</strong> y selecciona un archivo SVG.
          Esto mantiene la calidad del logo a cualquier tamaño.
        </Step>
        <div className="bg-brand-50 border border-brand-200 rounded-lg p-3 text-xs text-brand-700">
          <strong>Tip:</strong> Arrastra los elementos para moverlos. Usa las esquinas para
          redimensionar y la flecha curva para rotar. Presiona <kbd className="bg-white border border-brand-200 rounded px-1">Delete</kbd> para eliminar el elemento seleccionado.
        </div>
      </div>
    ),
  },
  {
    title: 'Manejo de capas',
    subtitle: 'Organiza tu diseño',
    icon: '🗂️',
    content: (
      <div className="space-y-4 text-sm text-slate-600">
        <Step number="1" title="Panel de Capas">
          En la parte inferior del panel izquierdo verás la lista de capas con todos los
          elementos del lado activo. Haz click en una capa para seleccionarla en el canvas.
        </Step>
        <Step number="2" title="Eliminar elementos">
          Haz click en la <strong>✕</strong> junto a un elemento en el panel de capas para
          eliminarlo, o selecciónalo en el canvas y presiona <kbd className="bg-slate-100 border border-slate-300 rounded px-1">Delete</kbd>.
        </Step>
        <Step number="3" title="Deshacer / Rehacer">
          Usa los botones ↩ ↪ en la barra superior para deshacer o rehacer acciones.
          También puedes guardar el diseño en JSON con el botón <strong>Guardar</strong> y
          cargarlo más tarde con <strong>Cargar</strong>.
        </Step>
      </div>
    ),
  },
  {
    title: 'Exportar para producción',
    subtitle: 'Archivos listos para el taller',
    icon: '📦',
    content: (
      <div className="space-y-4 text-sm text-slate-600">
        <p>
          Cuando tu diseño esté listo, haz click en <strong>Exportar</strong> en la barra
          superior. Verás la vista previa de las piezas de patronaje.
        </p>
        <div className="space-y-2">
          <div className="flex gap-2 items-start">
            <div className="w-6 h-0.5 bg-red-500 mt-2 shrink-0" />
            <div><strong className="text-slate-700">Línea de corte (rojo)</strong> — Corta exactamente sobre esta línea.</div>
          </div>
          <div className="flex gap-2 items-start">
            <div className="w-6 border-t-2 border-blue-500 border-dashed mt-2 shrink-0" />
            <div><strong className="text-slate-700">Costura (azul, 1cm)</strong> — Margen de costura incluido dentro de la línea de corte.</div>
          </div>
          <div className="flex gap-2 items-start">
            <div className="w-6 border-t-2 border-green-500 border-dashed mt-2 shrink-0" />
            <div><strong className="text-slate-700">Sangrado (verde, 3mm)</strong> — Para sublimación: el diseño se extiende 3mm extra.</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div className="bg-slate-50 rounded-lg p-3">
            <div className="font-semibold text-slate-700 text-xs mb-1">📄 Exportar SVG</div>
            <div className="text-xs text-slate-500">Archivo vectorial (1 unidad = 1mm). Ideal para Illustrator, Inkscape o plóter de corte.</div>
          </div>
          <div className="bg-brand-50 rounded-lg p-3">
            <div className="font-semibold text-brand-700 text-xs mb-1">📑 Exportar PDF</div>
            <div className="text-xs text-slate-500">A1 horizontal, completamente vectorial. Listo para imprimir en taller o plotter.</div>
          </div>
        </div>
      </div>
    ),
  },
];

function Step({ number, title, children }) {
  return (
    <div className="flex gap-3">
      <div className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
        {number}
      </div>
      <div>
        <div className="font-semibold text-slate-700 mb-0.5">{title}</div>
        <div>{children}</div>
      </div>
    </div>
  );
}

export default function OnboardingModal({ onClose }) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-brand-600 to-brand-700 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{current.icon}</span>
            <div>
              <h2 className="font-bold text-lg leading-tight">{current.title}</h2>
              <p className="text-brand-200 text-sm">{current.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Step indicators */}
        <div className="flex gap-1.5 px-6 pt-4">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={clsx(
                'h-1.5 rounded-full transition-all duration-200',
                i === step ? 'bg-brand-600 w-8' : 'bg-slate-200 w-4 hover:bg-slate-300'
              )}
            />
          ))}
        </div>

        {/* Content */}
        <div className="px-6 py-4 min-h-[280px]">
          {current.content}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
          <button
            onClick={onClose}
            className="text-sm text-slate-400 hover:text-slate-600 transition-colors"
          >
            Omitir
          </button>

          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={() => setStep(s => s - 1)}
                className="btn-secondary text-sm"
              >
                Anterior
              </button>
            )}
            {isLast ? (
              <button onClick={onClose} className="btn-primary text-sm">
                ¡Empezar a diseñar!
              </button>
            ) : (
              <button onClick={() => setStep(s => s + 1)} className="btn-primary text-sm">
                Siguiente →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useRef, useEffect, useState } from 'react';
import { CanvasContext } from '../canvas/DesignCanvas.jsx';
import { useFabricCanvas, applyShirtTemplate } from '../../hooks/useFabricCanvas.js';
import { useDesignSync } from '../../hooks/useDesignSync.js';
import { useDesignStore } from '../../store/designStore.js';
import Toolbar from './Toolbar.jsx';
import Sidebar from './Sidebar.jsx';
import DesignCanvas from '../canvas/DesignCanvas.jsx';
import ExportModal from '../export/ExportModal.jsx';
import OnboardingModal from '../onboarding/OnboardingModal.jsx';

export default function AppShell() {
  const canvasElRef = useRef(null);
  const { fabricRef, ready } = useFabricCanvas(canvasElRef);
  const [exportOpen, setExportOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(
    () => localStorage.getItem('maucow_onboarded') !== 'true'
  );

  const size = useDesignStore(s => s.design.size);
  const neckStyle = useDesignStore(s => s.design.neckStyle);
  const sleeveStyle = useDesignStore(s => s.design.sleeveStyle);
  const activeSide = useDesignStore(s => s.activeSide);

  // Apply shirt template whenever style changes
  useEffect(() => {
    if (!ready || !fabricRef.current) return;
    applyShirtTemplate(fabricRef.current, size, activeSide, neckStyle, sleeveStyle);
  }, [ready, size, activeSide, neckStyle, sleeveStyle]);

  // Wire Fabric ↔ store sync
  useDesignSync(fabricRef, ready);

  const handleCloseOnboarding = () => {
    localStorage.setItem('maucow_onboarded', 'true');
    setOnboardingOpen(false);
  };

  return (
    // Provider wraps everything — Sidebar AND DesignCanvas both get access
    <CanvasContext.Provider value={{ fabricRef, ready }}>
      <div className="flex flex-col h-full">
        <Toolbar
          onExport={() => setExportOpen(true)}
          onHelp={() => setOnboardingOpen(true)}
        />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <DesignCanvas canvasElRef={canvasElRef} ready={ready} />
        </div>
      </div>

      {exportOpen && <ExportModal onClose={() => setExportOpen(false)} />}
      {onboardingOpen && <OnboardingModal onClose={handleCloseOnboarding} />}
    </CanvasContext.Provider>
  );
}

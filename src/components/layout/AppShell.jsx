import React, { useState } from 'react';
import Toolbar from './Toolbar.jsx';
import Sidebar from './Sidebar.jsx';
import DesignCanvas from '../canvas/DesignCanvas.jsx';
import ExportModal from '../export/ExportModal.jsx';

export default function AppShell() {
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <div className="flex flex-col h-full">
      <Toolbar onExport={() => setExportOpen(true)} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <DesignCanvas />
      </div>
      {exportOpen && <ExportModal onClose={() => setExportOpen(false)} />}
    </div>
  );
}

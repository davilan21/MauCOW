import React from 'react';
import SizeSelector from '../panels/SizeSelector.jsx';
import SideToggle from '../panels/SideToggle.jsx';
import ShirtStylePanel from '../panels/ShirtStylePanel.jsx';
import ElementPanel from '../panels/ElementPanel.jsx';
import TextOptions from '../panels/TextOptions.jsx';
import LayerList from '../panels/LayerList.jsx';

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col overflow-y-auto shrink-0">
      <SideToggle />
      <SizeSelector />
      <ShirtStylePanel />
      <ElementPanel />
      <TextOptions />
      <LayerList />
    </aside>
  );
}

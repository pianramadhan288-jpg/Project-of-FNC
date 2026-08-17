import React from 'react';
import { DashboardMode } from '../types';
import { Download, RefreshCw, Plus } from 'lucide-react';

interface HeaderProps {
  mode: DashboardMode;
  onModeChange: (mode: DashboardMode) => void;
  onExportCSV: () => void;
  onResetData: () => void;
  onOpenAddModal?: () => void;
  totalEntries: number;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  onModeChange,
  onExportCSV,
  onResetData,
  onOpenAddModal,
  totalEntries,
}) => {
  return (
    <header className="border-b border-neutral-200 bg-white sticky top-0 z-20 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
        {/* Brand & Title */}
        <div className="flex items-center space-x-3">
          <div className="w-2 h-7 bg-neutral-900 rounded-xs"></div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-widest text-neutral-900 font-sans">
              BACKTEST OF FNC
            </h1>
            <p className="text-[10px] text-neutral-400 font-medium tracking-wider uppercase hidden sm:block">
              Stock Trading Backtest Log
            </p>
          </div>
        </div>

        {/* Controls: Mode Switcher & Tools */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Dashboard Mode Switcher */}
          <nav className="flex items-center space-x-1 bg-neutral-100 p-1 rounded-lg border border-neutral-200">
            <button
              type="button"
              id="tab-swing-btn"
              onClick={() => onModeChange('swing')}
              className={`px-3.5 sm:px-5 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                mode === 'swing'
                  ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Swing
            </button>
            <button
              type="button"
              id="tab-trading-btn"
              onClick={() => onModeChange('trading')}
              className={`px-3.5 sm:px-5 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                mode === 'trading'
                  ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Trading
            </button>
          </nav>

          {/* Quick Add Entry from Header on small screens or desktop */}
          {onOpenAddModal && (
            <button
              type="button"
              id="header-btn-add-entry"
              onClick={onOpenAddModal}
              className="bg-neutral-900 hover:bg-neutral-800 text-white px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider hidden sm:flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
              title={`Tambah Entry ${mode.toUpperCase()}`}
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>+ Entry</span>
            </button>
          )}

          {/* Actions: Export & Reset */}
          <div className="flex items-center gap-1.5 border-l border-neutral-200 pl-2 sm:pl-3">
            <button
              type="button"
              id="export-csv-btn"
              onClick={onExportCSV}
              title="Ekspor CSV"
              disabled={totalEntries === 0}
              className="px-2.5 py-1.5 text-neutral-600 hover:text-neutral-900 bg-white hover:bg-neutral-50 border border-neutral-200 rounded-sm transition-colors disabled:opacity-40 disabled:pointer-events-none text-xs font-medium flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[11px] font-semibold uppercase tracking-wider">CSV</span>
            </button>

            <button
              type="button"
              id="reset-data-btn"
              onClick={onResetData}
              title="Reset Data"
              className="px-2.5 py-1.5 text-neutral-600 hover:text-rose-600 bg-white hover:bg-rose-50 border border-neutral-200 hover:border-rose-200 rounded-sm transition-colors text-xs font-medium flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[11px] font-semibold uppercase tracking-wider">Reset</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

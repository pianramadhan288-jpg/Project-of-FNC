import { useState, useEffect, useMemo, useRef } from 'react';
import { DashboardMode, TradeEntry, TradeStatus } from './types';
import {
  getEntries,
  saveEntries,
  calculateStats,
  isTradeOverdue,
} from './utils/storage';
import { Header } from './components/Header';
import { StatsCard } from './components/StatsCard';
import { AddEntryModal } from './components/AddEntryModal';
import { TradeTable } from './components/TradeTable';
import { EditTradeModal } from './components/EditTradeModal';
import { ConfirmModal } from './components/ConfirmModal';
import { OverdueModal } from './components/OverdueModal';

export default function App() {
  const [mode, setMode] = useState<DashboardMode>('swing');
  const [swingEntries, setSwingEntries] = useState<TradeEntry[]>(() =>
    getEntries('swing')
  );
  const [tradingEntries, setTradingEntries] = useState<TradeEntry[]>(() =>
    getEntries('trading')
  );

  // Add Entry Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Overdue Modal State
  const [isOverdueModalOpen, setIsOverdueModalOpen] = useState(false);
  const hasAutoPromptedOverdueRef = useRef(false);

  // Active entries based on selected mode
  const currentEntries = mode === 'swing' ? swingEntries : tradingEntries;

  // List of overdue entries for Swing mode
  const overdueSwingEntries = useMemo(() => {
    return swingEntries.filter((entry) => isTradeOverdue(entry));
  }, [swingEntries]);

  // Auto show popup on initial mount if there are overdue swing trades
  useEffect(() => {
    if (mode === 'swing' && overdueSwingEntries.length > 0 && !hasAutoPromptedOverdueRef.current) {
      setIsOverdueModalOpen(true);
      hasAutoPromptedOverdueRef.current = true;
    }
  }, [mode, overdueSwingEntries.length]);

  // Persist whenever entries change
  useEffect(() => {
    saveEntries('swing', swingEntries);
  }, [swingEntries]);

  useEffect(() => {
    saveEntries('trading', tradingEntries);
  }, [tradingEntries]);

  // Compute stats for current mode
  const stats = useMemo(() => {
    return calculateStats(currentEntries);
  }, [currentEntries]);

  // Modal states
  const [editingEntry, setEditingEntry] = useState<TradeEntry | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    code: string;
  } | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  // Handle Add Entry
  const handleAddEntry = (data: {
    code: string;
    target: number;
    date: string;
    targetDate?: string;
  }) => {
    const newEntry: TradeEntry = {
      id: `${mode.substring(0, 2)}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      code: data.code,
      target: data.target,
      date: data.date,
      targetDate: data.targetDate,
      status: 'PENDING',
      createdAt: Date.now(),
    };

    if (mode === 'swing') {
      setSwingEntries((prev) => [newEntry, ...prev]);
    } else {
      setTradingEntries((prev) => [newEntry, ...prev]);
    }
  };

  // Handle Status Update (Quick action: WIN, LOSE, DRAW, PENDING)
  const handleUpdateStatus = (id: string, newStatus: TradeStatus) => {
    const updater = (prev: TradeEntry[]) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      );

    if (mode === 'swing') {
      setSwingEntries(updater);
    } else {
      setTradingEntries(updater);
    }
  };

  // Handle Edit Entry
  const handleOpenEdit = (entry: TradeEntry) => {
    setEditingEntry(entry);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (updatedEntry: TradeEntry) => {
    const updater = (prev: TradeEntry[]) =>
      prev.map((item) => (item.id === updatedEntry.id ? updatedEntry : item));

    if (mode === 'swing') {
      setSwingEntries(updater);
    } else {
      setTradingEntries(updater);
    }
    setEditingEntry(null);
  };

  // Handle Delete Entry
  const handlePromptDelete = (id: string, code: string) => {
    setDeleteTarget({ id, code });
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const updater = (prev: TradeEntry[]) =>
      prev.filter((item) => item.id !== deleteTarget.id);

    if (mode === 'swing') {
      setSwingEntries(updater);
    } else {
      setTradingEntries(updater);
    }
    setDeleteTarget(null);
    setIsDeleteModalOpen(false);
  };

  // Handle Reset Data
  const handleConfirmReset = () => {
    if (mode === 'swing') {
      setSwingEntries([]);
    } else {
      setTradingEntries([]);
    }
    setIsResetModalOpen(false);
  };

  // Export CSV
  const handleExportCSV = () => {
    if (currentEntries.length === 0) return;

    const isSwing = mode === 'swing';
    const headers = isSwing
      ? ['Kode', 'Target (%)', 'Tanggal Entry', 'Target Tanggal Hold', 'Status']
      : ['Kode', 'Target (%)', 'Tanggal Entry', 'Status'];

    const rows = currentEntries.map((entry) => {
      if (isSwing) {
        return [
          entry.code,
          entry.target.toString(),
          entry.date,
          entry.targetDate || '-',
          entry.status,
        ];
      }
      return [
        entry.code,
        entry.target.toString(),
        entry.date,
        entry.status,
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `backtest_fnc_${mode}_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 flex flex-col font-sans">
      {/* Top Header */}
      <Header
        mode={mode}
        onModeChange={(newMode) => {
          setMode(newMode);
          if (newMode === 'swing' && overdueSwingEntries.length > 0) {
            setIsOverdueModalOpen(true);
          }
        }}
        onExportCSV={handleExportCSV}
        onResetData={() => setIsResetModalOpen(true)}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        totalEntries={currentEntries.length}
      />

      {/* Main Content Area - Ultra Clean Dashboard */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* Win Rate & Stats Summary Cards */}
        <StatsCard
          stats={stats}
          mode={mode}
          onOpenOverdue={() => setIsOverdueModalOpen(true)}
        />

        {/* High Density Records Table */}
        <TradeTable
          entries={currentEntries}
          mode={mode}
          onUpdateStatus={handleUpdateStatus}
          onEditEntry={handleOpenEdit}
          onDeleteEntry={handlePromptDelete}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenOverdueModal={() => setIsOverdueModalOpen(true)}
        />
      </main>

      {/* High Density Footer */}
      <footer className="h-10 bg-white border-t border-neutral-200 flex items-center justify-between px-4 sm:px-8 text-[10px] text-neutral-400 uppercase tracking-widest font-mono">
        <div>Backtest Log System v1.0 • FNC Standard</div>
        <div id="footer-mode">Current Mode: {mode.toUpperCase()}</div>
      </footer>

      {/* Add Entry Pop-up Modal */}
      <AddEntryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddEntry={handleAddEntry}
        dashboardMode={mode}
      />

      {/* Overdue Pending Alert Pop-up Modal (Swing) */}
      <OverdueModal
        isOpen={isOverdueModalOpen}
        overdueEntries={overdueSwingEntries}
        onClose={() => setIsOverdueModalOpen(false)}
        onUpdateStatus={(id, status) => {
          handleUpdateStatus(id, status);
        }}
      />

      {/* Edit Entry Modal */}
      <EditTradeModal
        entry={editingEntry}
        mode={mode}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingEntry(null);
        }}
        onSave={handleSaveEdit}
      />

      {/* Confirm Delete Single Entry Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Hapus Entry"
        message={`Apakah Anda yakin ingin menghapus data saham ${deleteTarget?.code || ''}? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus Entry"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setIsDeleteModalOpen(false);
          setDeleteTarget(null);
        }}
      />

      {/* Confirm Reset Dashboard Data Modal */}
      <ConfirmModal
        isOpen={isResetModalOpen}
        title={`Reset Data Dashboard ${mode.toUpperCase()}`}
        message={`Semua ${currentEntries.length} data entry pada dashboard ${mode.toUpperCase()} akan dihapus secara permanen. Lanjutkan?`}
        confirmLabel="Reset Semua Data"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsResetModalOpen(false)}
      />
    </div>
  );
}

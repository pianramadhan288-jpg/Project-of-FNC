import React, { useState, useMemo } from 'react';
import { TradeEntry, TradeStatus, DashboardMode } from '../types';
import { formatDateIndo, isTradeOverdue, calculateDaysBetween, getTodayDate } from '../utils/storage';
import { Edit2, Trash2, Search, ChevronDown, Clock, AlertTriangle, Plus } from 'lucide-react';

interface TradeTableProps {
  entries: TradeEntry[];
  mode: DashboardMode;
  onUpdateStatus: (id: string, status: TradeStatus) => void;
  onEditEntry: (entry: TradeEntry) => void;
  onDeleteEntry: (id: string, code: string) => void;
  onOpenAddModal: () => void;
  onOpenOverdueModal?: () => void;
}

export const TradeTable: React.FC<TradeTableProps> = ({
  entries,
  mode,
  onUpdateStatus,
  onEditEntry,
  onDeleteEntry,
  onOpenAddModal,
  onOpenOverdueModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TradeStatus | 'OVERDUE'>('ALL');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const today = getTodayDate();

  // Filter & sort
  const filteredEntries = useMemo(() => {
    return entries
      .filter((entry) => {
        const matchesSearch =
          entry.code.toLowerCase().includes(searchQuery.toLowerCase().trim());
        
        let matchesStatus = true;
        if (statusFilter === 'OVERDUE') {
          matchesStatus = isTradeOverdue(entry);
        } else if (statusFilter !== 'ALL') {
          matchesStatus = entry.status === statusFilter;
        }

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (a.date !== b.date) {
          return b.date.localeCompare(a.date);
        }
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }, [entries, searchQuery, statusFilter]);

  // Count overdue entries
  const overdueCount = useMemo(() => {
    return entries.filter((e) => isTradeOverdue(e)).length;
  }, [entries]);

  const getStatusBorderClass = (entry: TradeEntry) => {
    if (isTradeOverdue(entry)) {
      return 'border-l-4 border-l-amber-500 bg-amber-50/20';
    }
    switch (entry.status) {
      case 'WIN':
        return 'border-l-4 border-l-emerald-500';
      case 'LOSE':
        return 'border-l-4 border-l-rose-500';
      case 'DRAW':
        return 'border-l-4 border-l-neutral-400';
      case 'PENDING':
      default:
        return 'border-l-4 border-l-transparent';
    }
  };

  const getStatusBadge = (entry: TradeEntry) => {
    const isMenuOpen = activeMenuId === entry.id;
    const overdue = isTradeOverdue(entry);

    if (entry.status === 'PENDING') {
      return (
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            id={`btn-win-${entry.id}`}
            onClick={() => onUpdateStatus(entry.id, 'WIN')}
            className="px-2 py-1 text-[10px] font-bold border border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all uppercase rounded-xs cursor-pointer tracking-wider shadow-xs active:scale-95"
            title="Tandai sebagai WIN"
          >
            Win
          </button>
          <button
            type="button"
            id={`btn-lose-${entry.id}`}
            onClick={() => onUpdateStatus(entry.id, 'LOSE')}
            className="px-2 py-1 text-[10px] font-bold border border-rose-600 text-rose-600 hover:bg-rose-600 hover:text-white transition-all uppercase rounded-xs cursor-pointer tracking-wider shadow-xs active:scale-95"
            title="Tandai sebagai LOSE"
          >
            Lose
          </button>
          <button
            type="button"
            id={`btn-draw-${entry.id}`}
            onClick={() => onUpdateStatus(entry.id, 'DRAW')}
            className="px-2 py-1 text-[10px] font-bold border border-neutral-400 text-neutral-600 hover:bg-neutral-600 hover:text-white transition-all uppercase rounded-xs cursor-pointer tracking-wider shadow-xs active:scale-95"
            title="Tandai sebagai DRAW"
          >
            Draw
          </button>

          {overdue && (
            <span className="text-[9px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded-xs animate-pulse">
              Jatuh Tempo
            </span>
          )}
        </div>
      );
    }

    let badgeColor = '';
    if (entry.status === 'WIN') {
      badgeColor = 'text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100';
    } else if (entry.status === 'LOSE') {
      badgeColor = 'text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100';
    } else if (entry.status === 'DRAW') {
      badgeColor = 'text-neutral-600 bg-neutral-50 border border-neutral-200 hover:bg-neutral-100';
    }

    return (
      <div className="relative inline-block">
        <button
          type="button"
          id={`status-badge-${entry.id}`}
          onClick={() => setActiveMenuId(isMenuOpen ? null : entry.id)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-widest cursor-pointer transition-colors ${badgeColor}`}
          title="Klik untuk koreksi status"
        >
          <span>{entry.status}</span>
          <ChevronDown className="w-3 h-3 opacity-60" />
        </button>

        {isMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setActiveMenuId(null)}
            />
            <div className="absolute left-0 mt-1 z-40 w-36 bg-white border border-neutral-200 rounded-sm shadow-lg py-1 text-xs">
              <div className="px-3 py-1 text-[9px] font-bold text-neutral-400 uppercase tracking-widest border-b border-neutral-100">
                Ubah Status
              </div>
              {(['WIN', 'LOSE', 'DRAW', 'PENDING'] as TradeStatus[]).map(
                (statusOption) => (
                  <button
                    key={statusOption}
                    type="button"
                    onClick={() => {
                      onUpdateStatus(entry.id, statusOption);
                      setActiveMenuId(null);
                    }}
                    className={`w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-neutral-50 font-mono text-xs transition-colors ${
                      entry.status === statusOption
                        ? 'text-neutral-900 font-bold bg-neutral-100'
                        : 'text-neutral-600'
                    }`}
                  >
                    <span>{statusOption}</span>
                    {entry.status === statusOption && (
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-900"></span>
                    )}
                  </button>
                )
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <section className="bg-white border border-neutral-200 rounded-sm shadow-xs overflow-hidden flex flex-col">
      {/* Overdue Banner if any pending swing trade passed deadline */}
      {mode === 'swing' && overdueCount > 0 && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-amber-900 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>{overdueCount} saham Swing</strong> telah melewati target tanggal hold dan membutuhkan evaluasi.
            </span>
          </div>
          {onOpenOverdueModal && (
            <button
              type="button"
              onClick={onOpenOverdueModal}
              className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold uppercase tracking-wider rounded-xs transition-colors shrink-0 cursor-pointer shadow-xs"
            >
              Evaluasi Sekarang
            </button>
          )}
        </div>
      )}

      {/* Controls Bar: Add Entry + Search & Filters */}
      <div className="p-3.5 border-b border-neutral-200 bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Left Side: + Tambah Entry button & Search */}
        <div className="flex items-center gap-2 flex-1 flex-wrap">
          {/* Primary Clean + Tambah Entry Action */}
          <button
            type="button"
            id="btn-open-add-modal"
            onClick={onOpenAddModal}
            className="bg-neutral-900 hover:bg-neutral-800 text-white px-3.5 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Tambah Entry {mode.toUpperCase()}</span>
          </button>

          {/* Search Input */}
          <div className="relative flex-1 min-w-[160px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode saham..."
              className="w-full bg-white border border-neutral-200 focus:outline-hidden focus:border-neutral-900 rounded-sm pl-8 pr-3 py-1.5 text-xs text-neutral-800 placeholder-neutral-400 font-mono uppercase"
            />
          </div>
        </div>

        {/* Right Side: Status Filters */}
        <div className="flex items-center gap-1 overflow-x-auto shrink-0">
          {(
            [
              { key: 'ALL', label: 'Semua' },
              ...(mode === 'swing' && overdueCount > 0
                ? [{ key: 'OVERDUE', label: `Jatuh Tempo (${overdueCount})` }]
                : []),
              { key: 'PENDING', label: 'Pending' },
              { key: 'WIN', label: 'Win' },
              { key: 'LOSE', label: 'Lose' },
              { key: 'DRAW', label: 'Draw' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              id={`filter-tab-${tab.key.toLowerCase()}`}
              onClick={() => setStatusFilter(tab.key as any)}
              className={`px-3 py-1 rounded-sm text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? tab.key === 'OVERDUE'
                    ? 'bg-amber-600 text-white'
                    : 'bg-neutral-900 text-white'
                  : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* High Density Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-[10px] font-bold text-neutral-500 uppercase tracking-widest">
              <th className="py-3 px-6 w-36">Kode Saham</th>
              <th className="py-3 px-6 w-32">Target (%)</th>
              <th className="py-3 px-6 min-w-[200px]">
                {mode === 'swing' ? 'Rentang Tanggal Hold' : 'Tanggal Entry'}
              </th>
              <th className="py-3 px-6 min-w-[220px]">Status</th>
              <th className="py-3 px-6 w-28 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-sm font-sans">
            {filteredEntries.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-14 text-center text-neutral-400 text-xs font-mono uppercase tracking-wider"
                >
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <p>
                      {entries.length === 0
                        ? `Belum ada data entry ${mode.toUpperCase()}.`
                        : 'Tidak ada data yang cocok dengan filter pencarian.'}
                    </p>
                    {entries.length === 0 && (
                      <button
                        type="button"
                        onClick={onOpenAddModal}
                        className="mt-2 px-4 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Tambah Entry Baru Sekarang</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              filteredEntries.map((entry) => {
                const overdue = isTradeOverdue(entry);
                const daysOverdue = entry.targetDate
                  ? calculateDaysBetween(entry.targetDate, today)
                  : 0;

                return (
                  <tr
                    key={entry.id}
                    id={`trade-row-${entry.id}`}
                    className={`hover:bg-neutral-50/70 transition-colors ${getStatusBorderClass(
                      entry
                    )}`}
                  >
                    {/* Stock Code */}
                    <td className="py-3.5 px-6 font-mono font-bold text-neutral-900 tracking-wider">
                      <div className="flex items-center gap-1.5">
                        <span>{entry.code}</span>
                        {overdue && (
                          <span
                            title={`Target waktu hold telah lewat ${daysOverdue} hari`}
                            className="text-amber-600"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Target (%) */}
                    <td className="py-3.5 px-6 font-mono text-neutral-800">
                      <span className="text-neutral-400 font-normal">+</span>
                      {entry.target.toFixed(1)}%
                    </td>

                    {/* Date / Date Range */}
                    <td className="py-3.5 px-6 font-mono text-xs">
                      {mode === 'swing' && entry.targetDate ? (
                        <div className="flex flex-col gap-0.5">
                          <div className="text-neutral-700 flex items-center gap-1">
                            <span>{formatDateIndo(entry.date)}</span>
                            <span className="text-neutral-400">→</span>
                            <span className={overdue ? 'text-amber-700 font-bold' : 'text-neutral-700'}>
                              {formatDateIndo(entry.targetDate)}
                            </span>
                          </div>
                          <div className="text-[10px] text-neutral-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>
                              {calculateDaysBetween(entry.date, entry.targetDate)} hari hold
                            </span>
                            {overdue && (
                              <span className="text-amber-600 font-semibold">
                                • (Lewat {daysOverdue} hari)
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-neutral-500">
                          {formatDateIndo(entry.date)}
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-6">
                      {getStatusBadge(entry)}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-6 text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        <button
                          type="button"
                          id={`btn-edit-${entry.id}`}
                          onClick={() => onEditEntry(entry)}
                          title="Edit Entry"
                          className="text-neutral-400 hover:text-neutral-900 text-[10px] font-bold uppercase transition-colors p-1 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          id={`btn-delete-${entry.id}`}
                          onClick={() => onDeleteEntry(entry.id, entry.code)}
                          title="Hapus Entry"
                          className="text-neutral-300 hover:text-rose-600 text-[10px] font-bold uppercase transition-colors p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-white border-t border-neutral-200 flex items-center justify-between text-[10px] text-neutral-400 uppercase tracking-widest font-mono">
        <div>
          Menampilkan {filteredEntries.length} dari {entries.length} data
        </div>
        <div className="flex items-center gap-4">
          <span>Urutan: Terbaru di atas</span>
        </div>
      </div>
    </section>
  );
};

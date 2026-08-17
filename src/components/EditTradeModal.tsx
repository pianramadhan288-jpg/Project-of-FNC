import React, { useState, useEffect } from 'react';
import { TradeEntry, TradeStatus, DashboardMode } from '../types';
import { addWeeksToDate, calculateDaysBetween, formatDateIndo, getTodayDate } from '../utils/storage';
import { X, Check, Clock } from 'lucide-react';

interface EditTradeModalProps {
  entry: TradeEntry | null;
  mode: DashboardMode;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: TradeEntry) => void;
}

export const EditTradeModal: React.FC<EditTradeModalProps> = ({
  entry,
  mode,
  isOpen,
  onClose,
  onSave,
}) => {
  const [code, setCode] = useState('');
  const [target, setTarget] = useState('');
  const [date, setDate] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [status, setStatus] = useState<TradeStatus>('PENDING');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (entry) {
      setCode(entry.code);
      setTarget(entry.target.toString());
      setDate(entry.date);
      setTargetDate(entry.targetDate || (mode === 'swing' ? addWeeksToDate(entry.date, 2) : ''));
      setStatus(entry.status);
      setError(null);
    }
  }, [entry, isOpen, mode]);

  if (!isOpen || !entry) return null;

  const handleApplyPresetWeeks = (weeks: number) => {
    const baseDate = date || getTodayDate();
    setTargetDate(addWeeksToDate(baseDate, weeks));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanCode = code.trim().toUpperCase();
    const cleanTarget = parseFloat(target);

    if (!cleanCode) {
      setError('Kode saham tidak boleh kosong.');
      return;
    }

    if (isNaN(cleanTarget) || cleanTarget <= 0) {
      setError('Target (%) harus berupa angka positif.');
      return;
    }

    if (!date) {
      setError('Tanggal entry tidak boleh kosong.');
      return;
    }

    if (mode === 'swing' && targetDate && targetDate < date) {
      setError('Tanggal target hold tidak boleh lebih awal dari tanggal entry.');
      return;
    }

    onSave({
      ...entry,
      code: cleanCode,
      target: cleanTarget,
      date,
      targetDate: mode === 'swing' ? (targetDate || undefined) : undefined,
      status,
    });

    onClose();
  };

  const holdDurationDays = mode === 'swing' && date && targetDate
    ? calculateDaysBetween(date, targetDate)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 backdrop-blur-xs">
      <div className="bg-white border border-neutral-200 rounded-sm w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-200 bg-neutral-50">
          <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-widest">
            Edit Data Entry ({entry.code})
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-neutral-900 rounded-xs transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Stock Code */}
          <div>
            <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
              Kode Saham
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="BBCA"
              maxLength={10}
              className="w-full bg-white border border-neutral-200 focus:outline-hidden focus:border-neutral-900 rounded-sm px-3 py-2 text-sm text-neutral-900 font-mono tracking-wider transition-colors uppercase"
            />
          </div>

          {/* Target (%) */}
          <div>
            <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
              Target (%)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="5.0"
                className="w-full bg-white border border-neutral-200 focus:outline-hidden focus:border-neutral-900 rounded-sm px-3 py-2 pr-7 text-sm text-neutral-900 font-mono transition-colors"
              />
              <span className="absolute right-3 top-2.5 text-xs text-neutral-400 font-mono">
                %
              </span>
            </div>
          </div>

          {/* Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
                Tanggal Entry
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white border border-neutral-200 focus:outline-hidden focus:border-neutral-900 rounded-sm px-3 py-2 text-sm text-neutral-800 font-mono transition-colors cursor-pointer"
              />
            </div>

            {mode === 'swing' && (
              <div>
                <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
                  Target Sampai Kapan
                </label>
                <input
                  type="date"
                  min={date}
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full bg-white border border-neutral-200 focus:outline-hidden focus:border-neutral-900 rounded-sm px-3 py-2 text-sm text-neutral-800 font-mono transition-colors cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Quick presets for Swing editing */}
          {mode === 'swing' && (
            <div className="bg-neutral-50 p-2.5 rounded-sm border border-neutral-200 space-y-1.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[9px] font-bold uppercase text-neutral-400">Preset Hold:</span>
                {[1, 2, 3, 4, 8].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => handleApplyPresetWeeks(w)}
                    className="px-1.5 py-0.5 text-[9px] font-mono bg-white border border-neutral-200 hover:border-neutral-400 rounded-xs text-neutral-700 cursor-pointer"
                  >
                    +{w}M
                  </button>
                ))}
              </div>
              <div className="text-[10px] font-mono text-neutral-500 flex items-center gap-1">
                <Clock className="w-3 h-3 text-neutral-400" />
                <span>Durasi: {holdDurationDays} hari ({formatDateIndo(date)} s/d {formatDateIndo(targetDate)})</span>
              </div>
            </div>
          )}

          {/* Status */}
          <div>
            <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5">
              Status Trade
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['PENDING', 'WIN', 'LOSE', 'DRAW'] as TradeStatus[]).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`py-1.5 px-1 rounded-sm text-[10px] font-bold font-mono uppercase tracking-wider transition-all cursor-pointer ${
                      status === st
                        ? st === 'WIN'
                          ? 'bg-emerald-600 text-white border border-emerald-600'
                          : st === 'LOSE'
                          ? 'bg-rose-600 text-white border border-rose-600'
                          : st === 'DRAW'
                          ? 'bg-neutral-600 text-white border border-neutral-600'
                          : 'bg-neutral-900 text-white border border-neutral-900'
                        : 'bg-neutral-50 text-neutral-600 border border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>

          {error && (
            <div className="text-xs text-rose-600 font-medium">{error}</div>
          )}

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold rounded-sm transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

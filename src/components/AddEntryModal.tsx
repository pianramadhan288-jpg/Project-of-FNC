import React, { useState, useRef, useEffect } from 'react';
import { getTodayDate, addWeeksToDate, calculateDaysBetween, formatDateIndo } from '../utils/storage';
import { Plus, X, Clock, Check } from 'lucide-react';
import { DashboardMode } from '../types';

interface AddEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddEntry: (data: { code: string; target: number; date: string; targetDate?: string }) => void;
  dashboardMode: DashboardMode;
}

export const AddEntryModal: React.FC<AddEntryModalProps> = ({
  isOpen,
  onClose,
  onAddEntry,
  dashboardMode,
}) => {
  const [code, setCode] = useState('');
  const [target, setTarget] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [targetDate, setTargetDate] = useState(() => addWeeksToDate(getTodayDate(), 2));
  const [error, setError] = useState<string | null>(null);

  const codeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setCode('');
      setTarget('');
      setDate(getTodayDate());
      setTargetDate(addWeeksToDate(getTodayDate(), 2));
      setError(null);
      setTimeout(() => {
        codeInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, dashboardMode]);

  if (!isOpen) return null;

  const handleDateChange = (newDate: string) => {
    setDate(newDate);
    if (dashboardMode === 'swing' && targetDate < newDate) {
      setTargetDate(addWeeksToDate(newDate, 2));
    }
  };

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
      setError('Kode saham wajib diisi.');
      codeInputRef.current?.focus();
      return;
    }

    if (isNaN(cleanTarget) || cleanTarget <= 0) {
      setError('Target (%) harus berupa angka positif.');
      return;
    }

    if (!date) {
      setError('Tanggal entry wajib diisi.');
      return;
    }

    if (dashboardMode === 'swing' && targetDate && targetDate < date) {
      setError('Tanggal target hold tidak boleh lebih awal dari tanggal entry.');
      return;
    }

    onAddEntry({
      code: cleanCode,
      target: cleanTarget,
      date,
      targetDate: dashboardMode === 'swing' ? targetDate : undefined,
    });

    onClose();
  };

  const holdDurationDays = dashboardMode === 'swing' && date && targetDate
    ? calculateDaysBetween(date, targetDate)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border border-neutral-200 rounded-sm w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-900 flex items-center gap-2">
              <span>Tambah Entry Baru</span>
              <span className="px-2 py-0.5 bg-neutral-900 text-white rounded-xs text-[10px] font-mono">
                {dashboardMode.toUpperCase()}
              </span>
            </h3>
            <p className="text-[11px] text-neutral-400 font-mono mt-0.5">
              Status awal otomatis: <span className="text-neutral-700 font-semibold">PENDING</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-900 p-1 transition-colors cursor-pointer rounded-xs"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Kode Saham */}
          <div>
            <label
              htmlFor="modal-stock-code-input"
              className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1"
            >
              Kode Saham
            </label>
            <input
              ref={codeInputRef}
              id="modal-stock-code-input"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Contoh: BBCA"
              maxLength={10}
              className="w-full bg-white border border-neutral-200 focus:outline-hidden focus:border-neutral-900 rounded-sm px-3.5 py-2 text-sm text-neutral-900 placeholder-neutral-400 font-mono tracking-wider transition-colors uppercase"
            />
          </div>

          {/* Target (%) */}
          <div>
            <label
              htmlFor="modal-target-percent-input"
              className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1"
            >
              Target Gain (%)
            </label>
            <div className="relative">
              <input
                id="modal-target-percent-input"
                type="number"
                step="0.1"
                min="0.1"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Contoh: 8.5"
                className="w-full bg-white border border-neutral-200 focus:outline-hidden focus:border-neutral-900 rounded-sm px-3.5 py-2 pr-8 text-sm text-neutral-900 placeholder-neutral-400 font-mono transition-colors"
              />
              <span className="absolute right-3.5 top-2.5 text-xs text-neutral-400 font-mono">
                %
              </span>
            </div>
          </div>

          {/* Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Tanggal Entry */}
            <div>
              <label
                htmlFor="modal-entry-date-input"
                className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1"
              >
                {dashboardMode === 'swing' ? 'Tanggal Beli (Entry)' : 'Tanggal Entry'}
              </label>
              <input
                id="modal-entry-date-input"
                type="date"
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full bg-white border border-neutral-200 focus:outline-hidden focus:border-neutral-900 rounded-sm px-3 py-2 text-sm text-neutral-800 font-mono transition-colors cursor-pointer"
              />
            </div>

            {/* Target Tanggal Hold (Khusus Swing) */}
            {dashboardMode === 'swing' && (
              <div>
                <label
                  htmlFor="modal-target-date-input"
                  className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1"
                >
                  Target Hold Sampai Kapan
                </label>
                <input
                  id="modal-target-date-input"
                  type="date"
                  min={date}
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full bg-white border border-neutral-200 focus:outline-hidden focus:border-neutral-900 rounded-sm px-3 py-2 text-sm text-neutral-800 font-mono transition-colors cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Khusus Swing: Presets & Info Durasi */}
          {dashboardMode === 'swing' && (
            <div className="bg-neutral-50 p-3 rounded-sm border border-neutral-200 space-y-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[9px] font-bold uppercase text-neutral-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Preset Target Hold:
                </span>
                {[
                  { label: '+1 Minggu', weeks: 1 },
                  { label: '+2 Minggu', weeks: 2 },
                  { label: '+3 Minggu', weeks: 3 },
                  { label: '+4 Minggu', weeks: 4 },
                  { label: '+8 Minggu (2 Bln)', weeks: 8 },
                ].map((preset) => {
                  const calculatedDate = addWeeksToDate(date || getTodayDate(), preset.weeks);
                  const isActive = targetDate === calculatedDate;
                  return (
                    <button
                      key={preset.weeks}
                      type="button"
                      onClick={() => handleApplyPresetWeeks(preset.weeks)}
                      className={`px-2 py-0.5 text-[10px] font-mono rounded-xs border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-neutral-900 text-white border-neutral-900 font-bold'
                          : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-100 hover:text-neutral-900'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] font-mono text-neutral-600 border-t border-neutral-200/60 pt-1.5 flex items-center justify-between">
                <span>Rencana Durasi Hold:</span>
                <span className="font-bold text-neutral-900">
                  {holdDurationDays} Hari ({formatDateIndo(date)} s/d {formatDateIndo(targetDate)})
                </span>
              </div>
            </div>
          )}

          {error && (
            <div className="text-xs text-rose-600 font-medium">
              {error}
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-neutral-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold rounded-sm transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              id="modal-btn-submit-entry"
              className="px-5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Simpan Entry</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React from 'react';
import { TradeEntry, TradeStatus } from '../types';
import { formatDateIndo, calculateDaysBetween, getTodayDate } from '../utils/storage';
import { Clock, Check, X, AlertTriangle } from 'lucide-react';

interface OverdueModalProps {
  isOpen: boolean;
  overdueEntries: TradeEntry[];
  onClose: () => void;
  onUpdateStatus: (id: string, status: TradeStatus) => void;
}

export const OverdueModal: React.FC<OverdueModalProps> = ({
  isOpen,
  overdueEntries,
  onClose,
  onUpdateStatus,
}) => {
  if (!isOpen || overdueEntries.length === 0) return null;

  const today = getTodayDate();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-neutral-200 rounded-sm w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-amber-100 text-amber-800 border border-amber-300 rounded-xs">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-900">
                Peringatan: Target Waktu Swing Terlewati
              </h3>
              <p className="text-[11px] text-neutral-500 font-medium mt-0.5">
                Ada <span className="font-bold text-neutral-900">{overdueEntries.length}</span> saham yang telah melewati target tanggal hold dan belum diberi status.
              </p>
            </div>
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

        {/* Modal Body / List of Overdue Trades */}
        <div className="p-6 max-h-[60vh] overflow-y-auto divide-y divide-neutral-100 space-y-4">
          <p className="text-xs text-neutral-600 leading-relaxed -mt-1">
            Batas waktu penanaman saham berikut sudah tercapai. Silakan evaluasi hasil trading Anda sekarang:
          </p>

          <div className="space-y-3 pt-2">
            {overdueEntries.map((entry) => {
              const daysOverdue = entry.targetDate
                ? calculateDaysBetween(entry.targetDate, today)
                : 0;

              return (
                <div
                  key={entry.id}
                  id={`overdue-card-${entry.id}`}
                  className="bg-neutral-50 border border-neutral-200 border-l-4 border-l-amber-500 p-4 rounded-sm transition-all hover:border-neutral-300"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-base text-neutral-900 tracking-wider">
                          {entry.code}
                        </span>
                        <span className="text-[11px] font-mono text-neutral-600 bg-white px-2 py-0.5 border border-neutral-200 rounded-xs">
                          Target: +{entry.target.toFixed(1)}%
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-xs flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {daysOverdue > 0 ? `Lewat ${daysOverdue} Hari` : 'Jatuh Tempo Hari Ini'}
                        </span>
                      </div>

                      <div className="text-[11px] text-neutral-500 font-mono mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>Entry: {formatDateIndo(entry.date)}</span>
                        <span>→</span>
                        <span>Target: {formatDateIndo(entry.targetDate)}</span>
                      </div>
                    </div>

                    {/* Quick Decision Action Buttons */}
                    <div className="flex items-center gap-1.5 self-end sm:self-center">
                      <button
                        type="button"
                        id={`overdue-win-${entry.id}`}
                        onClick={() => onUpdateStatus(entry.id, 'WIN')}
                        className="px-3 py-1.5 text-xs font-bold border border-emerald-600 text-emerald-700 bg-emerald-50 hover:bg-emerald-600 hover:text-white transition-all uppercase rounded-xs tracking-wider cursor-pointer shadow-xs active:scale-95"
                      >
                        Win
                      </button>
                      <button
                        type="button"
                        id={`overdue-lose-${entry.id}`}
                        onClick={() => onUpdateStatus(entry.id, 'LOSE')}
                        className="px-3 py-1.5 text-xs font-bold border border-rose-600 text-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white transition-all uppercase rounded-xs tracking-wider cursor-pointer shadow-xs active:scale-95"
                      >
                        Lose
                      </button>
                      <button
                        type="button"
                        id={`overdue-draw-${entry.id}`}
                        onClick={() => onUpdateStatus(entry.id, 'DRAW')}
                        className="px-3 py-1.5 text-xs font-bold border border-neutral-400 text-neutral-700 bg-neutral-100 hover:bg-neutral-600 hover:text-white transition-all uppercase rounded-xs tracking-wider cursor-pointer shadow-xs active:scale-95"
                      >
                        Draw
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between">
          <span className="text-[10px] text-neutral-400 font-mono uppercase tracking-widest">
            Backtest of FNC • Swing Hold Evaluation
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
          >
            Tutup & Evaluasi Nanti
          </button>
        </div>
      </div>
    </div>
  );
};

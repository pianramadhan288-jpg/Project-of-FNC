import React from 'react';
import { DashboardStats } from '../types';
import { AlertTriangle } from 'lucide-react';

interface StatsCardProps {
  stats: DashboardStats;
  mode: 'swing' | 'trading';
  onOpenOverdue?: () => void;
}

export const StatsCard: React.FC<StatsCardProps> = ({ stats, mode, onOpenOverdue }) => {
  const { winRate, totalCompleted, winCount, loseCount, drawCount, pendingCount, overdueCount } = stats;

  return (
    <section id="stats-grid" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6">
      {/* Total Completed */}
      <div className="bg-white border border-neutral-200 p-4 rounded-sm shadow-xs">
        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-tight">
          Total Completed
        </p>
        <h2 id="stat-total" className="text-2xl font-light font-mono text-neutral-900 mt-1">
          {totalCompleted}
        </h2>
        <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
          {mode.toUpperCase()} trades
        </p>
      </div>

      {/* Win */}
      <div className="bg-white border border-neutral-200 border-l-4 border-l-emerald-600 p-4 rounded-sm shadow-xs">
        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-tight">
          Win
        </p>
        <h2 id="stat-win" className="text-2xl font-light font-mono text-emerald-700 mt-1">
          {winCount}
        </h2>
        <p className="text-[10px] text-emerald-600/80 font-mono mt-0.5">
          {totalCompleted > 0 ? `${((winCount / totalCompleted) * 100).toFixed(0)}% closed` : '0%'}
        </p>
      </div>

      {/* Lose */}
      <div className="bg-white border border-neutral-200 border-l-4 border-l-rose-600 p-4 rounded-sm shadow-xs">
        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-tight">
          Lose
        </p>
        <h2 id="stat-lose" className="text-2xl font-light font-mono text-rose-700 mt-1">
          {loseCount}
        </h2>
        <p className="text-[10px] text-rose-600/80 font-mono mt-0.5">
          {totalCompleted > 0 ? `${((loseCount / totalCompleted) * 100).toFixed(0)}% closed` : '0%'}
        </p>
      </div>

      {/* Draw */}
      <div className="bg-white border border-neutral-200 border-l-4 border-l-neutral-400 p-4 rounded-sm shadow-xs">
        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-tight">
          Draw
        </p>
        <h2 id="stat-draw" className="text-2xl font-light font-mono text-neutral-600 mt-1">
          {drawCount}
        </h2>
        <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
          {totalCompleted > 0 ? `${((drawCount / totalCompleted) * 100).toFixed(0)}% closed` : '0%'}
        </p>
      </div>

      {/* Win Rate */}
      <div className="bg-neutral-900 p-4 rounded-sm shadow-xs border border-neutral-900 text-white">
        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-tight">
          Win Rate
        </p>
        <h2 id="stat-rate" className="text-2xl font-light font-mono text-white mt-1">
          {totalCompleted > 0 ? `${winRate}%` : '0.0%'}
        </h2>
        <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
          {winCount}/{totalCompleted} won
        </p>
      </div>

      {/* Pending */}
      <div
        className={`bg-white border p-4 rounded-sm shadow-xs transition-colors ${
          mode === 'swing' && (overdueCount || 0) > 0
            ? 'border-amber-400 bg-amber-50/30'
            : 'border-neutral-200 border-dashed'
        }`}
      >
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-tight">
            Pending
          </p>
          {mode === 'swing' && (overdueCount || 0) > 0 && onOpenOverdue && (
            <button
              type="button"
              onClick={onOpenOverdue}
              title="Ada saham yang sudah jatuh tempo! Klik untuk evaluasi."
              className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-700 bg-amber-100 hover:bg-amber-200 border border-amber-300 px-1.5 py-0.5 rounded-xs transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-2.5 h-2.5" />
              <span>{overdueCount} Jatuh Tempo</span>
            </button>
          )}
        </div>
        <h2 id="stat-pending" className="text-2xl font-light font-mono text-neutral-700 mt-1">
          {pendingCount}
        </h2>
        <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
          {mode === 'swing' && (overdueCount || 0) > 0 ? (
            <span className="text-amber-700 font-medium">Perlu evaluasi status</span>
          ) : (
            'Active trades'
          )}
        </p>
      </div>
    </section>
  );
};

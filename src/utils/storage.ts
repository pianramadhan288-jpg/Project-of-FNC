import { TradeEntry, DashboardMode, DashboardStats } from '../types';

const STORAGE_KEYS: Record<DashboardMode, string> = {
  swing: 'fnc_backtest_swing_entries',
  trading: 'fnc_backtest_trading_entries',
};

// Helper to format date YYYY-MM-DD
export function getTodayDate(): string {
  const today = new Date();
  return formatDateToISO(today);
}

export function formatDateToISO(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function addDaysToDate(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  d.setDate(d.getDate() + days);
  return formatDateToISO(d);
}

export function addWeeksToDate(dateStr: string, weeks: number): string {
  return addDaysToDate(dateStr, weeks * 7);
}

export function calculateDaysBetween(startDateStr: string, endDateStr: string): number {
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  const diffTime = end.getTime() - start.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

export function isTradeOverdue(entry: TradeEntry): boolean {
  if (entry.status !== 'PENDING' || !entry.targetDate) return false;
  const today = getTodayDate();
  return entry.targetDate <= today;
}

const DEFAULT_SWING_DATA: TradeEntry[] = [
  {
    id: 'sw-1',
    code: 'BBCA',
    target: 8.5,
    date: addDaysToDate(getTodayDate(), -21),
    targetDate: addDaysToDate(getTodayDate(), -7),
    status: 'WIN',
    createdAt: Date.now() - 21 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'sw-2',
    code: 'BBRI',
    target: 6.0,
    date: addDaysToDate(getTodayDate(), -14),
    targetDate: addDaysToDate(getTodayDate(), -2),
    status: 'PENDING', // Ini overdue pending
    createdAt: Date.now() - 14 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'sw-3',
    code: 'ASII',
    target: 7.0,
    date: addDaysToDate(getTodayDate(), -3),
    targetDate: addDaysToDate(getTodayDate(), 11),
    status: 'PENDING', // Masih aktif belum overdue
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
  },
];

const DEFAULT_TRADING_DATA: TradeEntry[] = [
  {
    id: 'tr-1',
    code: 'ADRO',
    target: 3.5,
    date: addDaysToDate(getTodayDate(), -1),
    status: 'WIN',
    createdAt: Date.now() - 1 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'tr-2',
    code: 'TLKM',
    target: 2.8,
    date: getTodayDate(),
    status: 'PENDING',
    createdAt: Date.now(),
  },
];

export function getEntries(mode: DashboardMode): TradeEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[mode]);
    if (!raw) {
      const defaultData = mode === 'swing' ? DEFAULT_SWING_DATA : DEFAULT_TRADING_DATA;
      saveEntries(mode, defaultData);
      return defaultData;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveEntries(mode: DashboardMode, entries: TradeEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS[mode], JSON.stringify(entries));
  } catch (error) {
    console.error('Failed to save entries to localStorage', error);
  }
}

export function calculateStats(entries: TradeEntry[]): DashboardStats {
  let winCount = 0;
  let loseCount = 0;
  let drawCount = 0;
  let pendingCount = 0;
  let overdueCount = 0;
  let totalTarget = 0;

  for (const entry of entries) {
    if (entry.status === 'WIN') winCount++;
    else if (entry.status === 'LOSE') loseCount++;
    else if (entry.status === 'DRAW') drawCount++;
    else if (entry.status === 'PENDING') {
      pendingCount++;
      if (isTradeOverdue(entry)) {
        overdueCount++;
      }
    }

    totalTarget += Number(entry.target) || 0;
  }

  const totalCompleted = winCount + loseCount + drawCount;
  const winRate = totalCompleted > 0 ? (winCount / totalCompleted) * 100 : 0;
  const avgTarget = entries.length > 0 ? totalTarget / entries.length : 0;

  return {
    totalCompleted,
    winCount,
    loseCount,
    drawCount,
    pendingCount,
    overdueCount,
    totalEntries: entries.length,
    winRate: Number(winRate.toFixed(1)),
    avgTarget: Number(avgTarget.toFixed(1)),
  };
}

export function formatDateIndo(dateStr?: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

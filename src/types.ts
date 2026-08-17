export type TradeStatus = 'PENDING' | 'WIN' | 'LOSE' | 'DRAW';

export type DashboardMode = 'swing' | 'trading';

export interface TradeEntry {
  id: string;
  code: string;
  target: number; // percentage, e.g. 5 or 8.5
  date: string; // YYYY-MM-DD (Entry date)
  targetDate?: string; // YYYY-MM-DD (Hold until date, specially for Swing)
  status: TradeStatus;
  notes?: string;
  createdAt: number;
}

export interface DashboardStats {
  totalCompleted: number; // WIN + LOSE + DRAW
  winCount: number;
  loseCount: number;
  drawCount: number;
  pendingCount: number;
  overdueCount?: number;
  totalEntries: number;
  winRate: number; // WIN / (WIN + LOSE + DRAW) * 100
  avgTarget: number;
}

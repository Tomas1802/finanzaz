export type Currency = 'CAD';

/**
 * Every money movement is a transaction. The whole app state is derived from
 * this ledger (event-sourced), which keeps balances consistent when entries
 * are added or deleted.
 *
 * - expense:    money leaves the bank, drawn from an envelope (categoryId).
 * - income:     money enters the bank, lands as "unassigned" until allocated.
 * - allocation: internal move of unassigned money into an envelope (no real
 *               bank movement). This is how Lauris "reserves" money.
 * - goal:       like an allocation but into the savings envelope and tagged to
 *               a specific savings goal (e.g. trip, phone).
 * - adjustment: signed correction so the app matches the real bank total.
 */
export type TransactionType =
  | 'expense'
  | 'income'
  | 'allocation'
  | 'goal'
  | 'adjustment';

export interface Category {
  id: string;
  name: string;
  /** Target reserved amount for the current cycle (the Excel "checkpoint"). */
  planned: number;
  icon: string;
  color: string;
  isSavings?: boolean;
  /** Planned amount is fixed and cannot be edited in Ajustes. */
  locked?: boolean;
  /** The "free money" pocket: shown as dinero libre, not as a sobre. */
  free?: boolean;
}

export interface Goal {
  id: string;
  /** Savings category this goal lives inside. */
  categoryId: string;
  name: string;
  icon: string;
  target: number;
  /** Suggested weekly contribution. */
  weekly: number;
}

export interface Transaction {
  id: string;
  /** ISO yyyy-mm-dd. */
  date: string;
  type: TransactionType;
  /** Always positive, except `adjustment` which is signed. */
  amount: number;
  categoryId?: string;
  goalId?: string;
  note?: string;
  createdAt: number;
}

export interface Meta {
  ownerName: string;
  currency: Currency;
  /** Bank balance when tracking started. */
  openingBalance: number;
  /** ISO date that anchors "Semana 0" of the weekly ledger. */
  startDate: string;
  /** Weeks per checkpoint cycle. */
  cycleWeeks: number;
}

export interface AppState {
  meta: Meta;
  categories: Category[];
  goals: Goal[];
  transactions: Transaction[];
  version: number;
}

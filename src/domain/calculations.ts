import type { AppState, Category, Goal } from './types';
import { round2 } from './money';
import { addDays, daysBetween } from './dates';

export interface CategoryView {
  category: Category;
  /** Money currently sitting in the envelope, available to spend. */
  allocated: number;
  /** Total spent from this envelope so far. */
  spent: number;
  planned: number;
}

export function categoryViews(state: AppState): CategoryView[] {
  const inflow: Record<string, number> = {};
  const spent: Record<string, number> = {};
  for (const t of state.transactions) {
    if (!t.categoryId) continue;
    if (t.type === 'allocation' || t.type === 'goal') {
      inflow[t.categoryId] = (inflow[t.categoryId] ?? 0) + t.amount;
    } else if (t.type === 'expense') {
      spent[t.categoryId] = (spent[t.categoryId] ?? 0) + t.amount;
    }
  }
  return state.categories.map((category) => {
    const inAmt = inflow[category.id] ?? 0;
    const outAmt = spent[category.id] ?? 0;
    return {
      category,
      allocated: round2(inAmt - outAmt),
      spent: round2(outAmt),
      planned: category.planned,
    };
  });
}

/** The real bank total: opening balance + income − expenses ± adjustments. */
export function totalBalance(state: AppState): number {
  let total = state.meta.openingBalance;
  for (const t of state.transactions) {
    if (t.type === 'income') total += t.amount;
    else if (t.type === 'expense') total -= t.amount;
    else if (t.type === 'adjustment') total += t.amount; // signed
  }
  return round2(total);
}

export function allocatedTotal(state: AppState): number {
  return round2(
    categoryViews(state)
      .filter((v) => !v.category.free)
      .reduce((sum, v) => sum + v.allocated, 0),
  );
}

/** Money in the bank that has not been reserved into any envelope yet. */
export function unassigned(state: AppState): number {
  return round2(totalBalance(state) - allocatedTotal(state));
}

export function plannedTotal(state: AppState): number {
  return round2(state.categories.reduce((sum, c) => sum + c.planned, 0));
}

export interface GoalView {
  goal: Goal;
  saved: number;
}

export function goalViews(state: AppState): GoalView[] {
  const saved: Record<string, number> = {};
  for (const t of state.transactions) {
    if (!t.goalId) continue;
    if (t.type === 'goal') saved[t.goalId] = (saved[t.goalId] ?? 0) + t.amount;
    else if (t.type === 'expense') saved[t.goalId] = (saved[t.goalId] ?? 0) - t.amount;
  }
  return state.goals.map((goal) => ({ goal, saved: round2(saved[goal.id] ?? 0) }));
}

export function weekIndexOf(state: AppState, dateIso: string): number {
  const diff = daysBetween(state.meta.startDate, dateIso);
  return diff < 0 ? 0 : Math.floor(diff / 7);
}

export interface WeekRow {
  index: number;
  startDate: string;
  endDate: string;
  income: number;
  /** categoryId -> amount spent that week. */
  expenseByCategory: Record<string, number>;
  totalExpense: number;
  /** Bank balance at the start of the week. */
  startBalance: number;
  /** Bank balance at the end of the week. */
  endBalance: number;
}

/** Build the week-by-week ledger from the transaction history. */
export function weeklyRows(state: AppState, todayIso: string): WeekRow[] {
  const maxFromTx = state.transactions.reduce((max, t) => {
    if (t.type !== 'expense' && t.type !== 'income') return max;
    return Math.max(max, weekIndexOf(state, t.date));
  }, 0);
  const maxWeek = Math.max(maxFromTx, weekIndexOf(state, todayIso));

  const rows: WeekRow[] = [];
  let running = state.meta.openingBalance;

  for (let i = 0; i <= maxWeek; i += 1) {
    const startDate = addDays(state.meta.startDate, i * 7);
    const endDate = addDays(startDate, 6);
    const expenseByCategory: Record<string, number> = {};
    let income = 0;
    let totalExpense = 0;
    let adjustment = 0; // signed bank correction from RECONCILE

    for (const t of state.transactions) {
      // allocation/goal are internal envelope moves and never touch the bank total.
      if (t.type !== 'expense' && t.type !== 'income' && t.type !== 'adjustment') continue;
      if (weekIndexOf(state, t.date) !== i) continue;
      if (t.type === 'income') {
        income += t.amount;
      } else if (t.type === 'adjustment') {
        adjustment += t.amount;
      } else {
        totalExpense += t.amount;
        if (t.categoryId) {
          expenseByCategory[t.categoryId] = round2(
            (expenseByCategory[t.categoryId] ?? 0) + t.amount,
          );
        }
      }
    }

    const startBalance = round2(running);
    const endBalance = round2(running + income - totalExpense + adjustment);
    running = endBalance;

    rows.push({
      index: i,
      startDate,
      endDate,
      income: round2(income),
      expenseByCategory,
      totalExpense: round2(totalExpense),
      startBalance,
      endBalance,
    });
  }

  return rows;
}

export interface CheckpointRow {
  /** Cycle number (0-based). */
  cycle: number;
  fromWeek: number;
  toWeek: number;
  expenseByCategory: Record<string, number>;
  totalExpense: number;
  income: number;
}

/** Group week rows into checkpoint cycles, summing spending per category. */
export function checkpoints(rows: WeekRow[], cycleWeeks: number): CheckpointRow[] {
  const result: CheckpointRow[] = [];
  for (let start = 0; start < rows.length; start += cycleWeeks) {
    const slice = rows.slice(start, start + cycleWeeks);
    if (slice.length === 0) continue;
    const expenseByCategory: Record<string, number> = {};
    let totalExpense = 0;
    let income = 0;
    for (const row of slice) {
      income += row.income;
      totalExpense += row.totalExpense;
      for (const [cat, amount] of Object.entries(row.expenseByCategory)) {
        expenseByCategory[cat] = round2((expenseByCategory[cat] ?? 0) + amount);
      }
    }
    result.push({
      cycle: start / cycleWeeks,
      fromWeek: slice[0].index,
      toWeek: slice[slice.length - 1].index,
      expenseByCategory,
      totalExpense: round2(totalExpense),
      income: round2(income),
    });
  }
  return result;
}

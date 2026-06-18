import type { AppState, Transaction } from '../domain/types';
import type { Action } from './actions';
import { totalBalance } from '../domain/calculations';
import { round2 } from '../domain/money';

function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function withTx(
  state: AppState,
  tx: Omit<Transaction, 'id' | 'createdAt'>,
): AppState {
  const transaction: Transaction = { ...tx, id: uid(), createdAt: Date.now() };
  return { ...state, transactions: [...state.transactions, transaction] };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'HYDRATE':
    case 'RESET':
      return action.state;

    case 'ADD_EXPENSE':
      return withTx(state, {
        type: 'expense',
        amount: round2(action.amount),
        categoryId: action.categoryId,
        goalId: action.goalId,
        date: action.date,
        note: action.note,
      });

    case 'ADD_INCOME':
      return withTx(state, {
        type: 'income',
        amount: round2(action.amount),
        date: action.date,
        note: action.note,
      });

    case 'ALLOCATE':
      return withTx(state, {
        type: 'allocation',
        amount: round2(action.amount),
        categoryId: action.categoryId,
        date: action.date,
        note: action.note,
      });

    case 'CONTRIBUTE_GOAL':
      return withTx(state, {
        type: 'goal',
        amount: round2(action.amount),
        categoryId: action.categoryId,
        goalId: action.goalId,
        date: action.date,
        note: action.note,
      });

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.id),
      };

    case 'SET_PLANNED':
      return {
        ...state,
        categories: state.categories.map((c) =>
          c.id === action.categoryId ? { ...c, planned: round2(action.planned) } : c,
        ),
      };

    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.category] };

    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((c) =>
          c.id === action.categoryId ? { ...c, ...action.changes } : c,
        ),
      };

    case 'DELETE_CATEGORY':
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== action.categoryId),
        goals: state.goals.filter((g) => g.categoryId !== action.categoryId),
        transactions: state.transactions.filter((t) => t.categoryId !== action.categoryId),
      };

    case 'RECONCILE': {
      const diff = round2(action.actualBalance - totalBalance(state));
      if (diff === 0) return state;
      return withTx(state, {
        type: 'adjustment',
        amount: diff,
        date: action.date,
        note: 'Ajuste de saldo',
      });
    }

    case 'UPDATE_META':
      return { ...state, meta: { ...state.meta, ...action.changes } };

    default:
      return state;
  }
}

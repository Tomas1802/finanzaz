import type { AppState, Category } from '../domain/types';

export type Action =
  | { type: 'HYDRATE'; state: AppState }
  | { type: 'RESET'; state: AppState }
  | { type: 'ADD_EXPENSE'; categoryId: string; amount: number; date: string; note?: string; goalId?: string }
  | { type: 'ADD_INCOME'; amount: number; date: string; note?: string }
  | { type: 'ALLOCATE'; categoryId: string; amount: number; date: string; note?: string }
  | { type: 'CONTRIBUTE_GOAL'; goalId: string; categoryId: string; amount: number; date: string; note?: string }
  | { type: 'DELETE_TRANSACTION'; id: string }
  | { type: 'SET_PLANNED'; categoryId: string; planned: number }
  | { type: 'ADD_CATEGORY'; category: Category }
  | { type: 'UPDATE_CATEGORY'; categoryId: string; changes: Partial<Category> }
  | { type: 'DELETE_CATEGORY'; categoryId: string }
  | { type: 'RECONCILE'; actualBalance: number; date: string }
  | { type: 'UPDATE_META'; changes: Partial<AppState['meta']> };

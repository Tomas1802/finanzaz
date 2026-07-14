import type { AppState, Transaction } from './types';
import { isoDate, mostRecentMonday } from './dates';

/**
 * Initial state. Opening balance 5070; envelopes pre-funded to their planned
 * amount. "locked" envelopes (Deuda Tío Andres, Dinero Sara) are reserves that
 * discount from free money but accept no expenses.
 */
export function createSeedState(): AppState {
  const startDate = isoDate(mostRecentMonday());
  const now = Date.now();
  let seq = 0;
  const id = () => `seed-${(seq += 1)}`;

  const categories = [
    { id: 'arriendo', name: 'Arriendo', planned: 908, icon: '🏠', color: '#6366f1' },
    { id: 'mercado', name: 'Mercado', planned: 800, icon: '🛒', color: '#16a34a' },
    { id: 'servicios', name: 'Servicios', planned: 60, icon: '💡', color: '#f59e0b' },
    { id: 'datos', name: 'Plan de datos', planned: 28, icon: '📱', color: '#0ea5e9' },
    { id: 'transporte', name: 'Transporte', planned: 45, icon: '🚌', color: '#14b8a6' },
    { id: 'deuda-andres', name: 'Deuda Tío Andres', planned: 1000, icon: '💳', color: '#ef4444', locked: true },
    { id: 'dinero-sara', name: 'Dinero Sara', planned: 850, icon: '🔒', color: '#64748b', locked: true },
    { id: 'ahorro-mario', name: 'Ahorro Mario', planned: 400, icon: '🐷', color: '#db2777', locked: true },
    { id: 'ahorro-celular', name: 'Ahorro celular', planned: 288, icon: '📲', color: '#0891b2', locked: true },
    { id: 'ocio', name: 'Ocio', planned: 691, icon: '🎉', color: '#a855f7', free: true },
  ];

  // Reserve the planned amount into each envelope.
  const transactions: Transaction[] = categories.map((c) => ({
    id: id(),
    date: startDate,
    type: 'allocation',
    amount: c.planned,
    categoryId: c.id,
    note: 'Reserva inicial',
    createdAt: now,
  }));

  return {
    meta: {
      ownerName: 'Lauris',
      currency: 'CAD',
      openingBalance: 5070,
      startDate,
      cycleWeeks: 4,
    },
    categories,
    goals: [],
    transactions,
    version: 1,
  };
}

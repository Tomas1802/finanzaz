import type { AppState, Transaction } from './types';
import { isoDate, mostRecentMonday } from './dates';

/**
 * Initial state built straight from Lauris's spreadsheet.
 *
 * Opening balance 2895. The eight envelopes are pre-funded to the yellow
 * "CHECKPOINT" plan (total 2681), leaving 214 unassigned — the buffer that
 * rolls into the next income wave. Savings starts with the trip fully funded
 * (400) and the phone goal at 0 / 500.
 */
export function createSeedState(): AppState {
  const startDate = isoDate(mostRecentMonday());
  const now = Date.now();
  let seq = 0;
  const id = () => `seed-${(seq += 1)}`;

  const categories = [
    { id: 'arriendo', name: 'Arriendo', planned: 908, icon: '🏠', color: '#6366f1' },
    { id: 'mercado', name: 'Mercado', planned: 600, icon: '🛒', color: '#16a34a' },
    { id: 'servicios', name: 'Servicios', planned: 120, icon: '💡', color: '#f59e0b' },
    { id: 'datos', name: 'Plan de datos', planned: 28, icon: '📱', color: '#0ea5e9' },
    { id: 'transporte', name: 'Transporte', planned: 30, icon: '🚌', color: '#14b8a6' },
    { id: 'ahorro', name: 'Ahorro', planned: 400, icon: '🐷', color: '#db2777', isSavings: true },
    { id: 'ocio', name: 'Ocio', planned: 95, icon: '🎉', color: '#a855f7' },
    { id: 'andres', name: 'Pago Andrés', planned: 500, icon: '💳', color: '#ef4444' },
  ];

  const goals = [
    { id: 'viaje', categoryId: 'ahorro', name: 'Viaje', icon: '✈️', target: 400, weekly: 0 },
    { id: 'celular', categoryId: 'ahorro', name: 'Celular nuevo', icon: '📲', target: 500, weekly: 72 },
  ];

  const transactions: Transaction[] = [];

  // Reserve the planned amount into each non-savings envelope.
  for (const c of categories) {
    if (c.isSavings) continue;
    transactions.push({
      id: id(),
      date: startDate,
      type: 'allocation',
      amount: c.planned,
      categoryId: c.id,
      note: 'Reserva inicial',
      createdAt: now,
    });
  }

  // Savings is funded through goals: the trip is already complete.
  transactions.push({
    id: id(),
    date: startDate,
    type: 'goal',
    amount: 400,
    categoryId: 'ahorro',
    goalId: 'viaje',
    note: 'Ahorro inicial del viaje',
    createdAt: now,
  });

  return {
    meta: {
      ownerName: 'Lauris',
      currency: 'CAD',
      openingBalance: 2895,
      startDate,
      cycleWeeks: 4,
    },
    categories,
    goals,
    transactions,
    version: 1,
  };
}

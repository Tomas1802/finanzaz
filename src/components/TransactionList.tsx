import { useStore } from '../state/store';
import type { Transaction } from '../domain/types';
import { money } from '../domain/money';
import { formatDate } from '../domain/dates';

const TYPE_META: Record<Transaction['type'], { label: string; sign: string; cls: string }> = {
  expense: { label: 'Gasto', sign: '−', cls: 'out' },
  income: { label: 'Ingreso', sign: '+', cls: 'in' },
  allocation: { label: 'Reserva', sign: '→', cls: 'move' },
  goal: { label: 'Ahorro', sign: '→', cls: 'move' },
  adjustment: { label: 'Ajuste', sign: '±', cls: 'move' },
};

export function TransactionList({ limit }: { limit?: number }) {
  const { state, dispatch } = useStore();

  const ordered = [...state.transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.createdAt - a.createdAt;
  });
  const shown = limit ? ordered.slice(0, limit) : ordered;

  if (shown.length === 0) {
    return <p className="empty">Aún no hay movimientos. Registra tu primer gasto con el botón ＋.</p>;
  }

  const nameOf = (id?: string) =>
    state.categories.find((c) => c.id === id)?.name ?? '';
  const iconOf = (id?: string) =>
    state.categories.find((c) => c.id === id)?.icon ?? '💵';

  return (
    <ul className="tx-list">
      {shown.map((t) => {
        const meta = TYPE_META[t.type];
        const title =
          t.type === 'income'
            ? 'Ingreso'
            : t.type === 'adjustment'
              ? 'Ajuste de saldo'
              : nameOf(t.categoryId) || meta.label;
        return (
          <li key={t.id} className="tx">
            <span className="tx-icon">{t.type === 'income' ? '💰' : iconOf(t.categoryId)}</span>
            <div className="tx-main">
              <span className="tx-title">{title}</span>
              <span className="tx-meta">
                {meta.label} · {formatDate(t.date)}
                {t.note ? ` · ${t.note}` : ''}
              </span>
            </div>
            <span className={`tx-amount ${meta.cls}`}>
              {meta.sign}{money(Math.abs(t.amount))}
            </span>
            <button
              className="tx-del"
              aria-label="Eliminar"
              onClick={() => {
                if (confirm('¿Eliminar este movimiento?')) {
                  dispatch({ type: 'DELETE_TRANSACTION', id: t.id });
                }
              }}
            >
              🗑
            </button>
          </li>
        );
      })}
    </ul>
  );
}

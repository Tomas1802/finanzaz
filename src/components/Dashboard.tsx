import { useState } from 'react';
import { useStore } from '../state/store';
import {
  categoryViews,
  totalBalance,
  unassigned,
  allocatedTotal,
} from '../domain/calculations';
import { money } from '../domain/money';
import { EnvelopeCard } from './EnvelopeCard';
import { TransactionList } from './TransactionList';
import { Modal } from './Modal';
import { ExpenseForm, IncomeForm } from './forms';

type Sheet = 'expense' | 'income' | null;

export function Dashboard() {
  const { state } = useStore();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [expenseCategory, setExpenseCategory] = useState<string | undefined>();

  const total = totalBalance(state);
  const free = unassigned(state);
  const reserved = allocatedTotal(state);
  const views = categoryViews(state);

  const openExpense = (categoryId?: string) => {
    setExpenseCategory(categoryId);
    setSheet('expense');
  };

  return (
    <div className="dashboard">
      <section className="hero">
        <p className="hero-label">Tienes en total</p>
        <p className="hero-amount">{money(total)}</p>
        <div className="hero-split">
          <div>
            <span className="hero-split-value">{money(reserved)}</span>
            <span className="hero-split-label">reservado en sobres</span>
          </div>
          <div>
            <span className={`hero-split-value ${free < 0 ? 'negative' : 'free'}`}>
              {money(free)}
            </span>
            <span className="hero-split-label">dinero libre</span>
          </div>
        </div>
      </section>

      <div className="actions">
        <button className="action primary" onClick={() => openExpense()}>
          ＋ Registrar gasto
        </button>
        <button className="action" onClick={() => setSheet('income')}>
          💰 Registrar ingreso
        </button>
      </div>

      <section>
        <h3 className="section-title">Tus sobres</h3>
        <div className="envelope-grid">
          {views.filter((v) => !v.category.free).map((v) => (
            <EnvelopeCard key={v.category.id} view={v} onClick={() => openExpense(v.category.id)} />
          ))}
        </div>
        <p className="tip">Toca un sobre para registrar un gasto en esa categoría.</p>
      </section>

      <section>
        <h3 className="section-title">Últimos movimientos</h3>
        <TransactionList limit={8} />
      </section>

      {sheet === 'expense' && (
        <Modal title="Registrar gasto" onClose={() => setSheet(null)}>
          <ExpenseForm onDone={() => setSheet(null)} initialCategoryId={expenseCategory} />
        </Modal>
      )}
      {sheet === 'income' && (
        <Modal title="Registrar ingreso" onClose={() => setSheet(null)}>
          <IncomeForm onDone={() => setSheet(null)} />
        </Modal>
      )}
    </div>
  );
}

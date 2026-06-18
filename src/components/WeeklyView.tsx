import { Fragment } from 'react';
import { useStore } from '../state/store';
import {
  weeklyRows,
  checkpoints,
  categoryViews,
  plannedTotal,
  type WeekRow,
  type CheckpointRow,
} from '../domain/calculations';
import { money } from '../domain/money';
import { today, formatRange } from '../domain/dates';

export function WeeklyView() {
  const { state } = useStore();
  const cycleWeeks = state.meta.cycleWeeks;
  const rows = weeklyRows(state, today());
  const cycleSummaries = checkpoints(rows, cycleWeeks);
  const byCycle = new Map<number, CheckpointRow>(cycleSummaries.map((c) => [c.cycle, c]));
  const cats = state.categories;
  const views = categoryViews(state);

  const blank = (n: number) => (n > 0 ? money(n) : '·');

  return (
    <div className="weekly">
      <section className="plan-card">
        <h3 className="section-title">Plan del ciclo ({cycleWeeks} semanas)</h3>
        <p className="tip">Esto es lo que debes reservar cada ciclo:</p>
        <ul className="plan-list">
          {views.map((v) => (
            <li key={v.category.id}>
              <span>{v.category.icon} {v.category.name}</span>
              <strong>{money(v.planned)}</strong>
            </li>
          ))}
          <li className="plan-total">
            <span>Total a reservar</span>
            <strong>{money(plannedTotal(state))}</strong>
          </li>
        </ul>
      </section>

      <section>
        <h3 className="section-title">Semana a semana</h3>
        <p className="tip">El “Restante” es el dinero total en tu banco al cerrar la semana.</p>
        <div className="table-scroll">
          <table className="ledger">
            <thead>
              <tr>
                <th className="sticky-col">Semana</th>
                <th>Ingreso</th>
                <th>Balance</th>
                {cats.map((c) => (
                  <th key={c.id} title={c.name}>{c.icon}</th>
                ))}
                <th>Restante</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row: WeekRow) => {
                const isCycleEnd = (row.index + 1) % cycleWeeks === 0;
                const cycle = byCycle.get(Math.floor(row.index / cycleWeeks));
                return (
                  <Fragment key={`w-${row.index}`}>
                    <tr>
                      <td className="sticky-col">
                        <span className="wk-num">Semana {row.index}</span>
                        <span className="wk-range">{formatRange(row.startDate, row.endDate)}</span>
                      </td>
                      <td>{blank(row.income)}</td>
                      <td>{money(row.startBalance)}</td>
                      {cats.map((c) => (
                        <td key={c.id}>{blank(row.expenseByCategory[c.id] ?? 0)}</td>
                      ))}
                      <td className="restante">{money(row.endBalance)}</td>
                    </tr>
                    {isCycleEnd && cycle && (
                      <tr className="checkpoint">
                        <td className="sticky-col">CHECKPOINT</td>
                        <td>{blank(cycle.income)}</td>
                        <td>—</td>
                        {cats.map((c) => (
                          <td key={c.id}>{blank(cycle.expenseByCategory[c.id] ?? 0)}</td>
                        ))}
                        <td className="restante">{money(cycle.totalExpense)}</td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { useStore } from '../state/store';
import { parseAmount, money } from '../domain/money';
import { today } from '../domain/dates';
import { categoryViews, unassigned, goalViews, totalBalance } from '../domain/calculations';

/** Shared amount input. */
function AmountInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>Monto (CAD)</span>
      <input
        type="number"
        inputMode="decimal"
        step="0.01"
        min="0"
        placeholder="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus
      />
    </label>
  );
}

function DateInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>Fecha</span>
      <input type="date" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function NoteInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>Nota (opcional)</span>
      <input
        type="text"
        placeholder="¿En qué fue?"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

/** Register a spend against an envelope. */
export function ExpenseForm({
  onDone,
  initialCategoryId,
}: {
  onDone: () => void;
  initialCategoryId?: string;
}) {
  const { state, dispatch } = useStore();
  const views = categoryViews(state).filter((v) => !v.category.locked);
  const [categoryId, setCategoryId] = useState(
    initialCategoryId ?? views[0]?.category.id ?? '',
  );
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());
  const [note, setNote] = useState('');
  const [goalId, setGoalId] = useState('');

  const view = views.find((v) => v.category.id === categoryId);
  const isSavings = !!view?.category.isSavings;
  const goalsForCategory = goalViews(state).filter(
    (g) => g.goal.categoryId === categoryId,
  );

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = parseAmount(amount);
    if (!categoryId || !Number.isFinite(value) || value <= 0) return;
    dispatch({
      type: 'ADD_EXPENSE',
      categoryId,
      amount: value,
      date,
      note: note.trim() || undefined,
      goalId: isSavings && goalId ? goalId : undefined,
    });
    onDone();
  }

  return (
    <form onSubmit={submit} className="form">
      <label className="field">
        <span>Categoría</span>
        <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setGoalId(''); }}>
          {views.map((v) => (
            <option key={v.category.id} value={v.category.id}>
              {v.category.icon} {v.category.name} — quedan {money(v.allocated)}
            </option>
          ))}
        </select>
      </label>

      {isSavings && goalsForCategory.length > 0 && (
        <label className="field">
          <span>¿De qué meta? (opcional)</span>
          <select value={goalId} onChange={(e) => setGoalId(e.target.value)}>
            <option value="">— Sin meta —</option>
            {goalsForCategory.map((g) => (
              <option key={g.goal.id} value={g.goal.id}>
                {g.goal.icon} {g.goal.name} — {money(g.saved)}
              </option>
            ))}
          </select>
        </label>
      )}

      <AmountInput value={amount} onChange={setAmount} />
      {view && (
        <p className="hint">
          Después quedarían <strong>{money(view.allocated - (parseAmount(amount) || 0))}</strong> en {view.category.name}.
        </p>
      )}
      <DateInput value={date} onChange={setDate} />
      <NoteInput value={note} onChange={setNote} />
      <button type="submit" className="btn-primary">Registrar gasto</button>
    </form>
  );
}

/** Add new money to the bank (lands as unassigned). */
export function IncomeForm({ onDone }: { onDone: () => void }) {
  const { dispatch } = useStore();
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());
  const [note, setNote] = useState('');

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = parseAmount(amount);
    if (!Number.isFinite(value) || value <= 0) return;
    dispatch({ type: 'ADD_INCOME', amount: value, date, note: note.trim() || undefined });
    onDone();
  }

  return (
    <form onSubmit={submit} className="form">
      <AmountInput value={amount} onChange={setAmount} />
      <p className="hint">Entra como dinero libre para que lo repartas en tus sobres.</p>
      <DateInput value={date} onChange={setDate} />
      <NoteInput value={note} onChange={setNote} />
      <button type="submit" className="btn-primary">Agregar ingreso</button>
    </form>
  );
}

/** Move unassigned money into an envelope (reserve / top-up). */
export function AllocateForm({ onDone }: { onDone: () => void }) {
  const { state, dispatch } = useStore();
  const free = unassigned(state);
  const spendable = state.categories.filter((c) => !c.isSavings);
  const [categoryId, setCategoryId] = useState(spendable[0]?.id ?? '');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = parseAmount(amount);
    if (!categoryId || !Number.isFinite(value) || value <= 0) return;
    dispatch({ type: 'ALLOCATE', categoryId, amount: value, date, note: 'Reserva' });
    onDone();
  }

  return (
    <form onSubmit={submit} className="form">
      <p className="hint">
        Dinero libre disponible: <strong>{money(free)}</strong>
      </p>
      <label className="field">
        <span>Reservar en</span>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          {spendable.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
      </label>
      <AmountInput value={amount} onChange={setAmount} />
      <DateInput value={date} onChange={setDate} />
      <button type="submit" className="btn-primary">Reservar dinero</button>
    </form>
  );
}

/** Put money toward a savings goal. */
export function GoalForm({ onDone }: { onDone: () => void }) {
  const { state, dispatch } = useStore();
  const free = unassigned(state);
  const [goalId, setGoalId] = useState(state.goals[0]?.id ?? '');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());

  const goal = state.goals.find((g) => g.id === goalId);

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = parseAmount(amount);
    if (!goal || !Number.isFinite(value) || value <= 0) return;
    dispatch({
      type: 'CONTRIBUTE_GOAL',
      goalId: goal.id,
      categoryId: goal.categoryId,
      amount: value,
      date,
      note: `Ahorro: ${goal.name}`,
    });
    onDone();
  }

  return (
    <form onSubmit={submit} className="form">
      <p className="hint">
        Dinero libre disponible: <strong>{money(free)}</strong>
      </p>
      <label className="field">
        <span>Meta</span>
        <select value={goalId} onChange={(e) => setGoalId(e.target.value)}>
          {state.goals.map((g) => (
            <option key={g.id} value={g.id}>
              {g.icon} {g.name}
            </option>
          ))}
        </select>
      </label>
      {goal && goal.weekly > 0 && (
        <p className="hint">Aporte sugerido por semana: <strong>{money(goal.weekly)}</strong></p>
      )}
      <AmountInput value={amount} onChange={setAmount} />
      <DateInput value={date} onChange={setDate} />
      <button type="submit" className="btn-primary">Aportar al ahorro</button>
    </form>
  );
}

/** Reconcile the app against the real bank balance. */
export function ReconcileForm({ onDone }: { onDone: () => void }) {
  const { state, dispatch } = useStore();
  const current = totalBalance(state);
  const [amount, setAmount] = useState(String(current));
  const [date, setDate] = useState(today());

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = parseAmount(amount);
    if (!Number.isFinite(value)) return;
    dispatch({ type: 'RECONCILE', actualBalance: value, date });
    onDone();
  }

  return (
    <form onSubmit={submit} className="form">
      <p className="hint">
        La app calcula <strong>{money(current)}</strong>. Si tu banco muestra otra
        cifra, escríbela y se crea un ajuste.
      </p>
      <label className="field">
        <span>Saldo real del banco (CAD)</span>
        <input
          type="number"
          inputMode="decimal"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          autoFocus
        />
      </label>
      <DateInput value={date} onChange={setDate} />
      <button type="submit" className="btn-primary">Ajustar saldo</button>
    </form>
  );
}

import type { GoalView } from '../domain/calculations';
import { money } from '../domain/money';
import { ProgressBar } from './ProgressBar';

export function GoalCard({ view }: { view: GoalView }) {
  const { goal, saved } = view;
  const ratio = goal.target > 0 ? saved / goal.target : 0;
  const done = saved >= goal.target;
  const remaining = Math.max(0, goal.target - saved);

  return (
    <div className="goal">
      <div className="goal-head">
        <span className="goal-icon">{goal.icon}</span>
        <div className="goal-titles">
          <span className="goal-name">{goal.name}</span>
          <span className="goal-sub">
            {money(saved)} de {money(goal.target)}
          </span>
        </div>
        <span className={`goal-pill ${done ? 'done' : ''}`}>
          {done ? '¡Listo! 🎉' : `${Math.round(ratio * 100)}%`}
        </span>
      </div>
      <ProgressBar value={ratio} color="#db2777" />
      {!done && (
        <p className="goal-foot">
          Faltan <strong>{money(remaining)}</strong>
          {goal.weekly > 0 && ` · ${money(goal.weekly)}/semana`}
        </p>
      )}
    </div>
  );
}

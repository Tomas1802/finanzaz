import type { CategoryView } from '../domain/calculations';
import { money } from '../domain/money';
import { ProgressBar } from './ProgressBar';

interface Props {
  view: CategoryView;
  onClick: () => void;
}

export function EnvelopeCard({ view, onClick }: Props) {
  const { category, allocated, spent, planned } = view;

  // Locked reserves just show a fixed amount — no bar, no disponible/gastado.
  if (category.locked) {
    return (
      <div
        className="envelope locked"
        style={{ background: `${category.color}14`, borderColor: `${category.color}55` }}
      >
        <div className="envelope-top">
          <span className="envelope-icon" style={{ background: `${category.color}26` }}>
            {category.icon}
          </span>
          <span className="envelope-name">{category.name}</span>
        </div>
        <div className="envelope-amount" style={{ color: category.color }}>
          {money(allocated)}
        </div>
        <div className="envelope-sub">reservado</div>
      </div>
    );
  }

  const ratio = planned > 0 ? spent / planned : 0;
  const overspent = allocated < 0;

  return (
    <button className="envelope" onClick={onClick} style={{ borderColor: `${category.color}33` }}>
      <div className="envelope-top">
        <span className="envelope-icon" style={{ background: `${category.color}1a` }}>
          {category.icon}
        </span>
        <span className="envelope-name">{category.name}</span>
      </div>
      <div className={`envelope-amount ${overspent ? 'negative' : ''}`}>
        {money(allocated)}
      </div>
      <div className="envelope-sub">disponible</div>
      <ProgressBar value={ratio} color={category.color} warnWhenFull />
      <div className="envelope-foot">
        <span>Gastado {money(spent)}</span>
        <span>de {money(planned)}</span>
      </div>
    </button>
  );
}

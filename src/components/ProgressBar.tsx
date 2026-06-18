interface ProgressBarProps {
  /** 0..1 (values outside are clamped). */
  value: number;
  color?: string;
  /** Tint the bar red as it approaches/exceeds full (for spending). */
  warnWhenFull?: boolean;
}

export function ProgressBar({ value, color = '#0f766e', warnWhenFull }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const fill = warnWhenFull && value >= 1 ? '#ef4444' : color;
  return (
    <div className="progress">
      <div className="progress-fill" style={{ width: `${pct}%`, background: fill }} />
    </div>
  );
}

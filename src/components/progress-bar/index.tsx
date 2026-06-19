interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  showPercent?: boolean;
  size?: 'sm' | 'md';
}

export function ProgressBar({ value, max, label, showPercent, size = 'md' }: ProgressBarProps) {
  const pct = max > 0 ? Math.min(Math.round((value / max) * 100), 100) : 0;
  const height = size === 'sm' ? 'h-1' : 'h-2';

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="mb-1 flex justify-between text-xs text-gray-400">
          {label && <span>{label}</span>}
          {showPercent && <span>{pct}%</span>}
        </div>
      )}
      <div className={`${height} w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800`}>
        <div
          className={`${height} rounded-full bg-accent transition-all duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

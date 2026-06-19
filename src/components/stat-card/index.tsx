interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
}

export function StatCard({ label, value, unit, trend, trendValue }: StatCardProps) {
  const trendIcon = { up: '↑', down: '↓', stable: '→' };
  const trendColor = {
    up: 'text-heat-green',
    down: 'text-error',
    stable: 'text-gray-400',
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-surface-dark">
      <p className="mb-1 text-xs uppercase tracking-wider text-gray-400">{label}</p>
      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-3xl font-medium">{value}</span>
        {unit && <span className="text-sm text-gray-400">{unit}</span>}
      </div>
      {trend && trendValue && (
        <p className={`mt-1.5 text-xs ${trendColor[trend]}`}>
          {trendIcon[trend]} {trendValue}
        </p>
      )}
    </div>
  );
}

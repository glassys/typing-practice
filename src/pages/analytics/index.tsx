import { useEffect } from 'react';
import { useAnalyticsStore } from '../../stores/analytics-store';
import { Keyboard } from '../../components/keyboard';
import { StatCard } from '../../components/stat-card';

const RANGE_OPTIONS = [
  { key: '7d' as const, label: '7 天' },
  { key: '30d' as const, label: '30 天' },
  { key: '90d' as const, label: '90 天' },
];

export default function AnalyticsPage() {
  const { range, trend, weaknesses, mistakes, modeBreakdown, loading, setRange, loadData } = useAnalyticsStore();

  useEffect(() => { loadData(); }, [loadData]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-sm text-gray-400">加载中...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-2xl font-medium">分析中心</h2>
        <p className="mt-1 text-sm text-gray-400">深入了解你的打字表现</p>
      </div>

      {/* Range selector */}
      <div className="flex gap-2">
        {RANGE_OPTIONS.map(opt => (
          <button
            key={opt.key}
            onClick={() => setRange(opt.key)}
            className={`rounded-md px-3 py-1.5 text-xs transition-colors ${
              range === opt.key ? 'bg-accent text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Trend charts */}
      {trend.length > 0 && (
        <div>
          <h3 className="mb-4 text-sm font-medium uppercase tracking-wider text-gray-400">WPM 趋势</h3>
          <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
            <div className="flex items-end gap-1 h-32">
              {trend.map((t) => {
                const maxWpm = Math.max(...trend.map(p => p.wpm), 1);
                return (
                  <div key={t.date} className="flex flex-1 flex-col items-center gap-1">
                    <span className="font-mono text-[10px] text-gray-400">{t.wpm}</span>
                    <div
                      className="w-full rounded-t bg-accent/30"
                      style={{ height: `${(t.wpm / maxWpm) * 100}%`, minHeight: '4px' }}
                    />
                    <span className="text-[10px] text-gray-300">{t.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mode comparison */}
      <div>
        <h3 className="mb-4 text-sm font-medium uppercase tracking-wider text-gray-400">模式对比 (平均 WPM)</h3>
        <div className="grid grid-cols-3 gap-4">
          <StatCard label="英文" value={modeBreakdown.EN.wpm || '--'} unit="WPM" />
          <StatCard label="中文" value={modeBreakdown.ZH.wpm || '--'} unit="CPM" />
          <StatCard label="代码" value={modeBreakdown.CODE.wpm || '--'} unit="WPM" />
        </div>
      </div>

      {/* Keyboard heatmap */}
      <div>
        <h3 className="mb-4 text-sm font-medium uppercase tracking-wider text-gray-400">按键热力图</h3>
        <div className="flex justify-center rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          {weaknesses.length > 0 ? (
            <Keyboard mode="heatmap" weaknesses={weaknesses} />
          ) : (
            <p className="py-8 text-sm text-gray-400">数据不足，多练几次来看看热力图吧</p>
          )}
        </div>
      </div>

      {/* Common mistake patterns */}
      <div>
        <h3 className="mb-4 text-sm font-medium uppercase tracking-wider text-gray-400">常见错误模式</h3>
        {mistakes.length > 0 ? (
          <div className="space-y-2">
            {mistakes.slice(0, 10).map((m, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-surface-dark">
                <span className="font-mono text-sm">{m.pattern}</span>
                <span className="text-xs text-gray-400">{m.count} 次</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">暂无数据</p>
        )}
      </div>
    </div>
  );
}

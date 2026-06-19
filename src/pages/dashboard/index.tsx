import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboardStore } from '../../stores/dashboard-store';
import { StatCard } from '../../components/stat-card';
import { Keyboard } from '../../components/keyboard';

export default function DashboardPage() {
  const { todaySummary, weaknesses, recommendations, trend, loading, loadData } = useDashboardStore();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-sm text-gray-400">加载中...</p>
      </div>
    );
  }

  const formatDuration = (ms: number) => `${Math.round(ms / 60000)}min`;

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <p className="text-sm text-gray-400">
          {new Date().toLocaleDateString('zh-CN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        <h2 className="mt-1 text-2xl font-medium">仪表盘</h2>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="今日练习"
          value={todaySummary ? formatDuration(todaySummary.totalDuration) : '--'}
        />
        <StatCard
          label="平均速度"
          value={todaySummary?.avgWpm ?? '--'}
          unit="WPM"
          trend={
            trend.length >= 2
              ? trend[trend.length - 1].wpm > trend[trend.length - 2].wpm
                ? 'up'
                : trend[trend.length - 1].wpm < trend[trend.length - 2].wpm
                  ? 'down'
                  : 'stable'
              : undefined
          }
        />
        <StatCard
          label="正确率"
          value={todaySummary?.avgAccuracy ?? '--'}
          unit="%"
        />
      </div>

      {/* Keyboard heatmap */}
      <div>
        <h3 className="mb-4 text-sm font-medium uppercase tracking-wider text-gray-400">按键准确率热力图</h3>
        <div className="flex justify-center rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          {weaknesses.length > 0 ? (
            <Keyboard mode="heatmap" weaknesses={weaknesses} />
          ) : (
            <p className="py-8 text-sm text-gray-400">完成更多练习以生成热力图</p>
          )}
        </div>
      </div>

      {/* Recommendation */}
      {recommendations.length > 0 && (
        <div>
          <h3 className="mb-4 text-sm font-medium uppercase tracking-wider text-gray-400">今日推荐</h3>
          <div className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-surface-dark">
            <p className="mb-1 font-medium">{recommendations[0].title}</p>
            <p className="mb-3 text-sm text-gray-500">{recommendations[0].description}</p>
            <button
              onClick={() => navigate('/challenge')}
              className="rounded bg-accent px-4 py-2 text-sm text-white transition-colors hover:bg-accent/90"
            >
              开始靶向练习 →
            </button>
          </div>
        </div>
      )}

      {/* Trend */}
      {trend.length > 0 && (
        <div>
          <h3 className="mb-4 text-sm font-medium uppercase tracking-wider text-gray-400">近 7 天趋势</h3>
          <div className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-surface-dark">
            <div className="flex items-end gap-2 h-24">
              {trend.map((t) => (
                <div key={t.date} className="flex flex-1 flex-col items-center gap-1">
                  <span className="font-mono text-xs">{t.wpm}</span>
                  <div
                    className="w-full rounded-t bg-accent/20"
                    style={{ height: `${Math.min((t.wpm / 100) * 100, 100)}%`, minHeight: '4px' }}
                  />
                  <span className="text-[10px] text-gray-400">{t.date.slice(5)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

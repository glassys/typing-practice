import { useLessonStore } from '../../stores/lesson-store';

export function LessonResult() {
  const { currentLesson, lastResult, resetResult } = useLessonStore();

  if (!lastResult || !currentLesson) return null;

  const passed = lastResult.wpm >= currentLesson.targetWpm && lastResult.accuracy >= currentLesson.targetAccuracy;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <p className="text-4xl">{passed ? '🎯' : '💪'}</p>
        <h2 className="mt-4 text-2xl font-medium">{passed ? '课程完成！' : '继续加油'}</h2>
        <p className="mt-1 text-sm text-gray-400">
          {passed
            ? `你已达到目标 ${currentLesson.targetWpm} WPM 和 ${currentLesson.targetAccuracy}% 正确率`
            : `目标：${currentLesson.targetWpm} WPM / ${currentLesson.targetAccuracy}%，再来一次？`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg border border-gray-200 bg-white p-5 text-center dark:border-gray-800 dark:bg-surface-dark">
          <p className="text-sm text-gray-400">速度</p>
          <p className="mt-1 font-mono text-3xl font-medium">{lastResult.wpm}</p>
          <p className="text-xs text-gray-400">WPM</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-5 text-center dark:border-gray-800 dark:bg-surface-dark">
          <p className="text-sm text-gray-400">正确率</p>
          <p className="mt-1 font-mono text-3xl font-medium">{lastResult.accuracy}%</p>
          <p className="text-xs text-gray-400">{passed ? '✓ 达标' : '未达标'}</p>
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button
          onClick={resetResult}
          className="rounded-md bg-accent px-6 py-2.5 text-sm text-white transition-colors hover:bg-accent/90"
        >
          返回课程列表
        </button>
      </div>
    </div>
  );
}

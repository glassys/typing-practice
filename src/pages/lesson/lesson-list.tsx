import { useEffect } from 'react';
import { useLessonStore } from '../../stores/lesson-store';
import type { Lesson, TypingMode } from '../../types';

export function LessonList() {
  const { course, courseMode, lessonProgress, loadCourse, startLesson } = useLessonStore();

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const handleModeSwitch = (mode: TypingMode) => {
    loadCourse(mode);
  };

  if (!course) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-sm text-gray-400">暂无课程</p>
      </div>
    );
  }

  function getStatus(lesson: Lesson): string {
    const key = `${course!.id}:${lesson.id}`;
    const progress = lessonProgress.get(key);
    // First lesson is always unlocked by default
    if (lesson.order === 1 && !progress) return 'unlocked';
    if (!progress || progress.status === 'locked') return 'locked';
    if (progress.status === 'completed') return 'completed';
    return 'unlocked';
  }

  return (
    <div>
      <h2 className="text-2xl font-medium">{course.title}</h2>
      <p className="mt-1 text-sm text-gray-400">{course.description}</p>

      {/* Mode switcher */}
      <div className="mt-4 flex gap-2">
        {(['EN', 'ZH'] as TypingMode[]).map(m => (
          <button
            key={m}
            onClick={() => handleModeSwitch(m)}
            className={`rounded-md px-3 py-1.5 text-xs transition-colors ${
              courseMode === m
                ? 'bg-accent text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
            }`}
          >
            {m === 'EN' ? '英文' : '拼音'}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-3">
        {course.lessons.map((lesson) => {
          const status = getStatus(lesson);
          const progress = lessonProgress.get(`${course.id}:${lesson.id}`);
          return (
            <div
              key={lesson.id}
              className={`rounded-lg border p-4 transition-colors ${
                status === 'locked'
                  ? 'border-gray-100 bg-gray-50 opacity-50 dark:border-gray-800 dark:bg-gray-800/50'
                  : 'border-gray-200 bg-white hover:border-accent/30 dark:border-gray-800 dark:bg-surface-dark cursor-pointer'
              }`}
              onClick={() => status !== 'locked' && startLesson(lesson)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{lesson.title}</h3>
                  <p className="mt-0.5 text-sm text-gray-400">{lesson.description}</p>
                </div>
                <div className="text-right">
                  {status === 'locked' && <span className="text-sm text-gray-300">🔒</span>}
                  {status === 'completed' && progress && (
                    <div className="text-xs text-gray-400">
                      <div>{progress.bestWpm} WPM</div>
                      <div>{progress.bestAccuracy}%</div>
                    </div>
                  )}
                  {status === 'unlocked' && <span className="text-sm text-accent">开始 →</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

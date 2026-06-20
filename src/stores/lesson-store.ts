import { create } from 'zustand';
import type { Lesson, LessonProgress, Course, TypingMode } from '../types';
import { ContentManager } from '../core/content-manager';
import { storageManager } from '../core/storage-manager';

interface LessonState {
  courseMode: TypingMode;
  course: Course | null;
  currentLesson: Lesson | null;
  lessonProgress: Map<string, LessonProgress>;
  viewingResult: boolean;
  lastResult: { wpm: number; accuracy: number } | null;
  zhCourseId: string; // 'zh-pinyin' | 'zh-shuangpin-xiaohe'

  loadCourse: (mode?: TypingMode, zhCourseId?: string) => Promise<void>;
  startLesson: (lesson: Lesson) => void;
  endLesson: (wpm: number, accuracy: number) => Promise<void>;
  resetResult: () => void;
}

export const useLessonStore = create<LessonState>((set, get) => ({
  courseMode: 'EN',
  course: null,
  currentLesson: null,
  lessonProgress: new Map(),
  viewingResult: false,
  lastResult: null,
  zhCourseId: 'zh-pinyin',

  loadCourse: async (mode?: TypingMode, zhCourseId?: string) => {
    const targetMode = mode || get().courseMode;
    const targetZhCourse = zhCourseId || get().zhCourseId;
    const course = ContentManager.getCourse(targetMode, targetZhCourse);
    if (!course) return;
    const progressList = await storageManager.getAllLessonProgress();
    const progressMap = new Map<string, LessonProgress>();
    for (const p of progressList) {
      progressMap.set(`${p.courseId}:${p.lessonId}`, p);
    }
    set({ course, courseMode: targetMode, zhCourseId: targetZhCourse, lessonProgress: progressMap });
  },

  startLesson: (lesson) => {
    set({ currentLesson: lesson, viewingResult: false, lastResult: null });
  },

  endLesson: async (wpm, accuracy) => {
    const { currentLesson, course } = get();
    if (!currentLesson || !course) return;

    const key = `${course.id}:${currentLesson.id}`;
    const existing = get().lessonProgress.get(key);
    const passed = wpm >= currentLesson.targetWpm && accuracy >= currentLesson.targetAccuracy;

    const progress: LessonProgress = {
      courseId: course.id,
      lessonId: currentLesson.id,
      status: passed ? 'completed' : (existing?.status || 'unlocked'),
      bestWpm: Math.max(wpm, existing?.bestWpm || 0),
      bestAccuracy: Math.max(accuracy, existing?.bestAccuracy || 0),
      attempts: (existing?.attempts || 0) + 1,
    };

    await storageManager.saveLessonProgress(progress);

    // Unlock next lesson if passed
    if (passed) {
      const nextLesson = course.lessons.find(l => l.order === currentLesson.order + 1);
      if (nextLesson) {
        const nextKey = `${course.id}:${nextLesson.id}`;
        const nextExisting = get().lessonProgress.get(nextKey);
        if (!nextExisting || nextExisting.status === 'locked') {
          await storageManager.saveLessonProgress({
            courseId: course.id,
            lessonId: nextLesson.id,
            status: 'unlocked',
            bestWpm: 0,
            bestAccuracy: 0,
            attempts: 0,
          });
        }
      }
    }

    const progressList = await storageManager.getAllLessonProgress();
    const progressMap = new Map<string, LessonProgress>();
    for (const p of progressList) {
      progressMap.set(`${p.courseId}:${p.lessonId}`, p);
    }

    set({
      lessonProgress: progressMap,
      viewingResult: true,
      lastResult: { wpm, accuracy },
    });
  },

  resetResult: () => set({ viewingResult: false, lastResult: null, currentLesson: null }),
}));

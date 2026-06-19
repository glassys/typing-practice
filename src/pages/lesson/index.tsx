import { useLessonStore } from '../../stores/lesson-store';
import { LessonList } from './lesson-list';
import { LessonView } from './lesson-view';
import { LessonResult } from './lesson-result';

export default function LessonPage() {
  const { currentLesson, viewingResult } = useLessonStore();

  if (viewingResult) return <LessonResult />;
  if (currentLesson) return <LessonView />;
  return <LessonList />;
}

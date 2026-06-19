import { TypingArea } from '../../components/typing-area';
import { useLessonStore } from '../../stores/lesson-store';
import { storageManager } from '../../core/storage-manager';
import type { Session, Keystroke } from '../../types';
import { AnalysisEngine } from '../../core/analysis-engine';

export function LessonView() {
  const { currentLesson, courseMode, endLesson } = useLessonStore();

  if (!currentLesson) return null;

  async function handleSessionEnd(session: Session, keystrokes: Keystroke[]) {
    const id = await storageManager.saveSession(session);
    const keystrokesWithSession = keystrokes.map(k => ({ ...k, sessionId: id }));
    await storageManager.saveKeystrokes(keystrokesWithSession);

    // Update mistake patterns
    for (const ks of keystrokes) {
      if (!ks.isCorrect) {
        await storageManager.upsertMistakePattern(ks.expectedChar, ks.typedChar, ks.expectedChar);
      }
    }

    // Update daily summary
    const today = new Date().toISOString().slice(0, 10);
    const todayStart = new Date(today).getTime();
    const tomorrowStart = todayStart + 86400000;
    const allSessions = await storageManager.getAllSessions(500);
    const todaySessions = allSessions.filter(
      s => s.startedAt >= todayStart && s.startedAt < tomorrowStart
    );
    const summary = AnalysisEngine.buildDailySummary(todaySessions, today);
    await storageManager.upsertDailySummary(summary);

    endLesson(session.wpm, session.accuracy);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-medium">{currentLesson.title}</h2>
          <p className="text-sm text-gray-400">
            目标：{currentLesson.targetWpm} WPM / {currentLesson.targetAccuracy}% 正确率
          </p>
        </div>
      </div>
      <TypingArea
        targetText={currentLesson.content}
        mode={courseMode}
        sessionType="lesson"
        contentId={currentLesson.id}
        onSessionEnd={handleSessionEnd}
      />
    </div>
  );
}

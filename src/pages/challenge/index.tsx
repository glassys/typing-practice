import { useEffect } from 'react';
import { useChallengeStore } from '../../stores/challenge-store';
import { TypingArea } from '../../components/typing-area';
import { storageManager } from '../../core/storage-manager';
import { AnalysisEngine } from '../../core/analysis-engine';
import type { Session, Keystroke } from '../../types';

const MODE_LABELS: Record<string, string> = {
  EN: '英文', ZH: '中文', CODE: '代码', ALL: '全部',
};

export default function ChallengePage() {
  const {
    contents, selectedContent, filterMode,
    viewingResult, lastResult,
    loadContents, setFilter, selectContent,
    endChallenge, reset,
  } = useChallengeStore();

  useEffect(() => { loadContents(); }, [loadContents]);

  const filteredContents = filterMode === 'ALL'
    ? contents
    : contents.filter(c => c.mode === filterMode);

  async function handleSessionEnd(session: Session, keystrokes: Keystroke[]) {
    const id = await storageManager.saveSession(session);
    await storageManager.saveKeystrokes(keystrokes.map(k => ({ ...k, sessionId: id })));
    for (const ks of keystrokes) {
      if (!ks.isCorrect) await storageManager.upsertMistakePattern(ks.expectedChar, ks.typedChar, ks.expectedChar);
    }
    const today = new Date().toISOString().slice(0, 10);
    const todayStart = new Date(today).getTime();
    const allSessions = await storageManager.getAllSessions(500);
    const todaySessions = allSessions.filter(s => s.startedAt >= todayStart && s.startedAt < todayStart + 86400000);
    await storageManager.upsertDailySummary(AnalysisEngine.buildDailySummary(todaySessions, today));
    endChallenge(session.wpm, session.accuracy);
  }

  // Result view
  if (viewingResult && lastResult) {
    return (
      <div className="space-y-8 text-center">
        <p className="text-4xl">⚡</p>
        <h2 className="text-2xl font-medium">挑战完成</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-surface-dark">
            <p className="text-sm text-gray-400">速度</p>
            <p className="mt-1 font-mono text-3xl font-medium">{lastResult.wpm} <span className="text-sm">WPM</span></p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-surface-dark">
            <p className="text-sm text-gray-400">正确率</p>
            <p className="mt-1 font-mono text-3xl font-medium">{lastResult.accuracy}%</p>
          </div>
        </div>
        <button onClick={reset} className="rounded-md bg-accent px-6 py-2.5 text-sm text-white hover:bg-accent/90">
          再来一次
        </button>
      </div>
    );
  }

  // Typing view
  if (selectedContent) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-medium">{selectedContent.title}</h2>
            <p className="text-sm text-gray-400">{selectedContent.author} · {MODE_LABELS[selectedContent.mode]}</p>
          </div>
          <button onClick={reset} className="text-sm text-gray-400 hover:text-text-light dark:hover:text-text-dark">
            ← 返回选择
          </button>
        </div>
        <TypingArea
          targetText={selectedContent.content}
          mode={selectedContent.mode}
          sessionType="challenge"
          contentId={selectedContent.id}
          onSessionEnd={handleSessionEnd}
        />
      </div>
    );
  }

  // Selection view
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-medium">自由挑战</h2>
        <p className="mt-1 text-sm text-gray-400">选择一个内容开始练习</p>
      </div>

      {/* Mode filter */}
      <div className="flex gap-2">
        {(['ALL', 'EN', 'ZH', 'CODE'] as const).map(m => (
          <button
            key={m}
            onClick={() => setFilter(m)}
            className={`rounded-md px-3 py-1.5 text-xs transition-colors ${
              filterMode === m
                ? 'bg-accent text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
            }`}
          >
            {MODE_LABELS[m]}
          </button>
        ))}
      </div>

      {/* Content list */}
      <div className="space-y-3">
        {filteredContents.map(content => (
          <div
            key={content.id}
            onClick={() => selectContent(content)}
            className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:border-accent/30 dark:border-gray-800 dark:bg-surface-dark"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">{content.title}</h3>
                <p className="mt-0.5 text-sm text-gray-400">
                  {content.author} · {MODE_LABELS[content.mode]} · {content.difficulty === 'easy' ? '简单' : content.difficulty === 'medium' ? '中等' : '困难'}
                </p>
              </div>
              <span className="text-sm text-accent">开始 →</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useTypingSession } from '../../hooks/use-typing-session';
import type { TypingAreaConfig } from '../../types';

function formatTime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

export function TypingArea(config: TypingAreaConfig) {
  const { state, containerRef, isFocused, handleFocus, handleBlur, handleResume, engineRef } =
    useTypingSession({
      targetText: config.targetText,
      mode: config.mode,
      sessionType: config.sessionType,
      contentId: config.contentId,
      engineOptions: config.engineOptions,
      onSessionEnd: (s) => {
        config.onSessionEnd(
          {
            mode: config.mode,
            type: config.sessionType,
            contentId: config.contentId,
            startedAt: s.startTime || Date.now(),
            duration: s.elapsedMs,
            totalChars: s.totalChars,
            correctChars: s.correctChars,
            wpm: s.wpm,
            accuracy: s.accuracy,
            mistakeCount: s.errors,
          },
          s.keystrokes
        );
      },
    });

  const targetChars = config.targetText.split('');

  function charClass(index: number): string {
    if (index < state.currentIndex) {
      return state.mistakeIndices.has(index)
        ? 'text-error line-through'
        : 'text-gray-300 dark:text-gray-600';
    }
    if (index === state.currentIndex) {
      return 'border-b-2 border-accent bg-accent/5';
    }
    return 'text-gray-500 dark:text-gray-400';
  }

  return (
    <div className="w-full">
      {/* Target text display */}
      <div
        ref={containerRef}
        tabIndex={0}
        className="relative cursor-text rounded-lg border border-gray-200 bg-white p-8 outline-none focus:ring-2 focus:ring-accent/20 dark:border-gray-800 dark:bg-surface-dark"
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        {!isFocused && state.status !== 'finished' && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-white/80 dark:bg-surface-dark/80"
            onClick={handleResume}
          >
            <span className="text-sm text-gray-400">
              {state.status === 'paused' ? '已暂停 — 点击继续' : '点击开始打字'}
            </span>
          </div>
        )}

        <div className="font-mono text-xl leading-relaxed tracking-wide">
          {targetChars.map((char, i) => (
            <span key={i} className={charClass(i)}>
              {char === '\n' ? (
                <>
                  <span className="text-gray-300 dark:text-gray-600">¶</span>
                  <br />
                </>
              ) : (
                char
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Live stats */}
      <div className="mt-4 flex items-center justify-center gap-8 text-sm text-gray-400">
        {/* Challenge mode indicator */}
        {config.challengeMode === 'timed' && config.engineOptions?.timeLimitSeconds && (
          <span>
            <span className="font-mono text-lg font-medium text-text-light dark:text-text-dark">
              {formatTime(config.engineOptions.timeLimitSeconds * 1000 - state.elapsedMs)}
            </span>
          </span>
        )}
        {config.challengeMode === 'fixed' && config.engineOptions?.wordLimit && (
          <span>
            <span className="font-mono text-lg font-medium text-text-light dark:text-text-dark">
              {engineRef.current?.getWordCount() ?? 0}/{config.engineOptions.wordLimit}
            </span>{' '}
            词
          </span>
        )}
        {config.challengeMode === 'endless' && (
          <span>
            <span className="font-mono text-lg font-medium text-text-light dark:text-text-dark">
              {formatTime(state.elapsedMs)}
            </span>
          </span>
        )}
        <span>
          <span className="font-mono text-lg font-medium text-text-light dark:text-text-dark">{state.wpm}</span> WPM
        </span>
        <span>
          <span className="font-mono text-lg font-medium text-text-light dark:text-text-dark">{state.accuracy}%</span> 正确率
        </span>
        <span>
          <span className="font-mono text-lg font-medium text-text-light dark:text-text-dark">
            {state.currentIndex}/{state.totalChars}
          </span> 字符
        </span>
      </div>

      {/* Progress bar */}
      <div className="mt-3">
        <div className="h-1 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div
            className="h-1 rounded-full bg-accent transition-all duration-150"
            style={{ width: `${(state.currentIndex / state.totalChars) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

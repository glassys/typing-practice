import type { Keystroke, Session, WeaknessItem, TrendPoint, Recommendation, DailySummary, TypingMode } from '../types';

export class AnalysisEngine {
  /** 分析每个按键的错误率，按错误率降序排列 */
  static analyzeWeaknesses(keystrokes: Keystroke[], _sessions: Session[]): WeaknessItem[] {
    const keyStats = new Map<string, { total: number; mistakes: number }>();

    for (const ks of keystrokes) {
      const key = ks.expectedChar;
      const stats = keyStats.get(key) || { total: 0, mistakes: 0 };
      stats.total++;
      if (!ks.isCorrect) stats.mistakes++;
      keyStats.set(key, stats);
    }

    const weaknesses: WeaknessItem[] = [];
    for (const [key, stats] of keyStats) {
      if (stats.total >= 3) { // minimum sample size
        weaknesses.push({
          key,
          errorRate: stats.mistakes / stats.total,
          totalAttempts: stats.total,
          mistakes: stats.mistakes,
        });
      }
    }

    return weaknesses.sort((a, b) => b.errorRate - a.errorRate);
  }

  /** 基于弱项生成靶向练习推荐 */
  static generateRecommendations(weaknesses: WeaknessItem[]): Recommendation[] {
    if (weaknesses.length === 0) return [];

    const top = weaknesses.slice(0, 5);
    const keys = top.map(w => w.key);

    // Generate practice text focusing on weak keys
    const practiceChars = keys.join('');
    const suggestedContent = generatePracticeText(keys);

    return [{
      title: '弱项专项练习',
      description: `以下按键需要加强：${keys.join(', ')}`,
      targetKeys: keys,
      suggestedContent,
    }];
  }

  /** 按天聚合会话数据为趋势点 */
  static computeTrend(sessions: Session[], days: number): TrendPoint[] {
    const now = new Date();
    const startDate = new Date(now.getTime() - days * 86400000);
    const dayMap = new Map<string, Session[]>();

    for (const s of sessions) {
      const date = new Date(s.startedAt).toISOString().slice(0, 10);
      if (new Date(date) >= startDate) {
        const list = dayMap.get(date) || [];
        list.push(s);
        dayMap.set(date, list);
      }
    }

    const trend: TrendPoint[] = [];
    for (const [date, daySessions] of dayMap) {
      const totalWpm = daySessions.reduce((sum, s) => sum + s.wpm, 0);
      const totalAcc = daySessions.reduce((sum, s) => sum + s.accuracy, 0);
      const totalDur = daySessions.reduce((sum, s) => sum + s.duration, 0);
      trend.push({
        date,
        wpm: Math.round(totalWpm / daySessions.length),
        accuracy: Math.round(totalAcc / daySessions.length),
        duration: totalDur,
      });
    }

    return trend.sort((a, b) => a.date.localeCompare(b.date));
  }

  /** 从当天的所有会话生成每日汇总 */
  static buildDailySummary(sessions: Session[], date: string): DailySummary {
    const totalDuration = sessions.reduce((sum, s) => sum + s.duration, 0);
    const totalSessions = sessions.length;
    const avgWpm = sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.wpm, 0) / sessions.length)
      : 0;
    const avgAccuracy = sessions.length > 0
      ? sessions.reduce((sum, s) => sum + s.accuracy, 0) / sessions.length
      : 0;

    const modeBreakdown: Record<TypingMode, number> = { EN: 0, ZH: 0, CODE: 0 };
    for (const s of sessions) {
      modeBreakdown[s.mode] = (modeBreakdown[s.mode] || 0) + s.duration;
    }

    return { date, totalDuration, totalSessions, avgWpm, avgAccuracy, modeBreakdown };
  }

  /** 从按键序列中检测常见错误模式（包含前文上下文的双字母模式） */
  static detectMistakePatterns(keystrokes: Keystroke[]): Array<{ pattern: string; key: string; count: number }> {
    const patternCounts = new Map<string, { pattern: string; key: string; count: number }>();

    for (let i = 0; i < keystrokes.length; i++) {
      const curr = keystrokes[i];
      if (!curr.isCorrect) {
        // Form pattern with context from previous keystroke if it was correct
        let pattern: string;
        if (i > 0 && keystrokes[i - 1].isCorrect) {
          const prev = keystrokes[i - 1];
          pattern = `${prev.expectedChar}${curr.expectedChar}→${prev.typedChar}${curr.typedChar}`;
        } else {
          pattern = `${curr.expectedChar}→${curr.typedChar}`;
        }
        const existing = patternCounts.get(pattern);
        if (existing) {
          existing.count++;
        } else {
          patternCounts.set(pattern, { pattern, key: curr.expectedChar, count: 1 });
        }
      }
    }

    return Array.from(patternCounts.values())
      .filter(p => p.count >= 2)
      .sort((a, b) => b.count - a.count);
  }
}

function generatePracticeText(keys: string[]): string {
  // 简单实现：用这些按键生成随机练习词
  const words = [
    keys.join(''),
    keys.reverse().join(''),
    keys.join(' ') + ' ' + keys.join(''),
  ];
  return words.join(' ');
}

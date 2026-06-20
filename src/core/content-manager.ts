import type { Course, ChallengeContent, CustomContent, TypingMode } from '../types';
import { englishLessons } from '../data/english-lessons';
import { pinyinLessons } from '../data/zh-pinyin-lessons';
import { shpLessons } from '../data/shp-lessons';
import { challengeContents } from '../data/challenge-content';

export class ContentManager {
  /** 获取指定模式的课程 */
  static getCourse(mode: TypingMode, courseId?: string): Course | null {
    if (mode === 'EN') return englishLessons;
    if (mode === 'ZH') {
      if (courseId === 'zh-shuangpin-xiaohe') return shpLessons;
      return pinyinLessons; // default for ZH
    }
    // CODE lessons are v1.1
    return null;
  }

  /** 获取挑战内容 */
  static getChallengeContents(mode?: TypingMode): ChallengeContent[] {
    if (!mode) return challengeContents;
    return challengeContents.filter(c => c.mode === mode);
  }

  /** 检测文本语言 */
  static detectLanguage(text: string): TypingMode {
    const sample = text.slice(0, 100);
    const hasChinese = /[一-鿿]/.test(sample);
    if (hasChinese) return 'ZH';

    // Code indicators: many special chars, braces, semicolons, keywords
    const codeChars = sample.match(/[{}\[\]();=><]/g);
    const alphaChars = sample.match(/[a-zA-Z]/g);
    if (codeChars && alphaChars && codeChars.length > alphaChars.length * 0.15) {
      return 'CODE';
    }

    // Check for programming keywords
    const codePatterns = /\b(function|const|let|var|if|for|while|return|import|export|class|def|fn)\b/;
    if (codePatterns.test(sample)) return 'CODE';

    return 'EN';
  }

  /** 导入自定义内容 */
  static importContent(title: string, text: string): CustomContent {
    return {
      title,
      content: text,
      language: ContentManager.detectLanguage(text),
      createdAt: Date.now(),
    };
  }
}

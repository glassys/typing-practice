import { useState } from 'react';
import { TypingArea } from '../../components/typing-area';
import { ContentManager } from '../../core/content-manager';
import { storageManager } from '../../core/storage-manager';
import { AnalysisEngine } from '../../core/analysis-engine';
import type { CustomContent, Session, Keystroke } from '../../types';

export default function ImportPage() {
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [savedContent, setSavedContent] = useState<CustomContent | null>(null);
  const [practicing, setPracticing] = useState(false);
  const [result, setResult] = useState<{ wpm: number; accuracy: number } | null>(null);

  const language = text ? ContentManager.detectLanguage(text) : null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50000) {
      alert('文件大小不能超过 50KB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      setText(content);
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    };
    reader.readAsText(file);
  };

  const handleSave = async () => {
    if (!text.trim() || !title.trim()) return;
    const content = ContentManager.importContent(title.trim(), text.trim());
    const id = await storageManager.saveCustomContent(content);
    setSavedContent({ ...content, id });
  };

  async function handleSessionEnd(session: Session, keystrokes: Keystroke[]) {
    const id = await storageManager.saveSession(session);
    await storageManager.saveKeystrokes(keystrokes.map(k => ({ ...k, sessionId: id })));
    for (const ks of keystrokes) {
      if (!ks.isCorrect && savedContent) {
        await storageManager.upsertMistakePattern(ks.expectedChar, ks.typedChar, ks.expectedChar);
      }
    }
    const today = new Date().toISOString().slice(0, 10);
    const allSessions = await storageManager.getAllSessions(500);
    const todaySessions = allSessions.filter(s => {
      const d = new Date(s.startedAt).toISOString().slice(0, 10);
      return d === today;
    });
    await storageManager.upsertDailySummary(AnalysisEngine.buildDailySummary(todaySessions, today));
    setResult({ wpm: session.wpm, accuracy: session.accuracy });
    setPracticing(false);
  }

  if (practicing && savedContent) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-medium">{savedContent.title}</h2>
            <p className="text-sm text-gray-400">自定义导入</p>
          </div>
          <button onClick={() => { setPracticing(false); setResult(null); }} className="text-sm text-gray-400">
            ← 返回
          </button>
        </div>
        <TypingArea
          targetText={savedContent.content}
          mode={savedContent.language}
          sessionType="import"
          contentId={`custom-${savedContent.id}`}
          onSessionEnd={handleSessionEnd}
        />
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-8 text-center">
        <p className="text-4xl">📋</p>
        <h2 className="text-2xl font-medium">练习完成</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-surface-dark">
            <p className="text-sm text-gray-400">速度</p>
            <p className="mt-1 font-mono text-3xl font-medium">{result.wpm} <span className="text-sm">WPM</span></p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-surface-dark">
            <p className="text-sm text-gray-400">正确率</p>
            <p className="mt-1 font-mono text-3xl font-medium">{result.accuracy}%</p>
          </div>
        </div>
        <button onClick={() => setResult(null)} className="rounded-md bg-accent px-6 py-2.5 text-sm text-white hover:bg-accent/90">
          继续
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-medium">自定义导入</h2>
        <p className="mt-1 text-sm text-gray-400">粘贴文本或上传文件，练习你想练的任何内容</p>
      </div>

      <div className="space-y-4">
        <input
          type="text"
          placeholder="练习标题..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-md border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-accent/20 dark:border-gray-800 dark:bg-surface-dark"
        />

        <textarea
          placeholder="在此粘贴文本内容..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          maxLength={50000}
          className="w-full rounded-md border border-gray-200 bg-white px-4 py-3 text-sm font-mono outline-none focus:ring-2 focus:ring-accent/20 dark:border-gray-800 dark:bg-surface-dark resize-y"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <label className="cursor-pointer rounded-md border border-gray-200 px-3 py-2 text-xs text-gray-500 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/50">
              上传文件 (.txt, 最大 50KB)
              <input type="file" accept=".txt,.md,.js,.ts,.py,.java,.go,.rs" onChange={handleFileUpload} className="hidden" />
            </label>
            {language && <span className="text-xs text-gray-400">检测到：{language === 'EN' ? '英文' : language === 'ZH' ? '中文' : '代码'}</span>}
          </div>
          <div className="flex gap-3">
            {savedContent && (
              <span className="self-center text-xs text-heat-green">已保存</span>
            )}
            <button
              onClick={handleSave}
              disabled={!text.trim() || !title.trim()}
              className="rounded-md bg-gray-100 px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 disabled:opacity-50 dark:bg-gray-800 dark:text-gray-400"
            >
              保存
            </button>
            <button
              onClick={async () => {
                if (!text.trim()) return;
                const content = ContentManager.importContent(title.trim() || '未命名', text.trim());
                const id = await storageManager.saveCustomContent(content);
                setSavedContent({ ...content, id });
                setPracticing(true);
              }}
              disabled={!text.trim()}
              className="rounded-md bg-accent px-4 py-2 text-sm text-white hover:bg-accent/90 disabled:opacity-50"
            >
              开始练习 →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

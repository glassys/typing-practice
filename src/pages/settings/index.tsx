import { useState, useEffect } from 'react';
import { useSettingsStore } from '../../stores/settings-store';
import { storageManager } from '../../core/storage-manager';
import { SoundManager } from '../../core/sound-manager';
import { useToastStore } from '../../components/toast';
import { Modal } from '../../components/modal';
import type { ThemeMode, KeyboardLayout } from '../../types';

export default function SettingsPage() {
  const {
    theme, keyboardLayout, soundEnabled, soundVolume,
    setTheme, setKeyboardLayout, setSoundEnabled, setSoundVolume,
  } = useSettingsStore();
  const toast = useToastStore((s) => s.show);
  const [showClearModal, setShowClearModal] = useState(false);

  // Sync SoundManager settings on mount
  useEffect(() => {
    SoundManager.setEnabled(soundEnabled);
    SoundManager.setVolume(soundVolume);
  }, []);

  async function handleExport() {
    const data = {
      sessions: await storageManager.getAllSessions(99999),
      keystrokes: await storageManager.getAllKeystrokes(),
      mistakePatterns: await storageManager.getAllMistakePatterns(),
      lessonProgress: await storageManager.getAllLessonProgress(),
      dailySummaries: await storageManager.getAllDailySummaries(),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `typing-practice-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('数据已导出', 'success');
  }

  async function handleClearData() {
    await storageManager.clearAll();
    setShowClearModal(false);
    toast('所有数据已清除', 'info');
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-2xl font-medium">设置</h2>
      </div>

      {/* Theme */}
      <section>
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-gray-400">主题</h3>
        <div className="flex gap-2">
          {[
            { value: 'light' as ThemeMode, label: '☀️ 亮色' },
            { value: 'dark' as ThemeMode, label: '🌙 暗色' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTheme(opt.value)}
              className={`rounded-md px-4 py-2 text-sm transition-colors ${
                theme === opt.value
                  ? 'bg-accent text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Keyboard Layout */}
      <section>
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-gray-400">键盘布局</h3>
        <div className="flex gap-2">
          {[
            { value: 'qwerty' as KeyboardLayout, label: 'QWERTY' },
            { value: 'dvorak' as KeyboardLayout, label: 'Dvorak' },
            { value: 'colemak' as KeyboardLayout, label: 'Colemak' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setKeyboardLayout(opt.value)}
              className={`rounded-md px-4 py-2 text-sm transition-colors ${
                keyboardLayout === opt.value
                  ? 'bg-accent text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Sound */}
      <section>
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-gray-400">音效</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => {
                setSoundEnabled(e.target.checked);
                SoundManager.setEnabled(e.target.checked);
              }}
              className="h-4 w-4 rounded border-gray-300 text-accent focus:ring-accent"
            />
            <span className="text-sm">启用打字音效</span>
          </label>
          {soundEnabled && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400">音量</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={soundVolume}
                onChange={(e) => {
                  const vol = parseFloat(e.target.value);
                  setSoundVolume(vol);
                  SoundManager.setVolume(vol);
                }}
                className="h-1 w-32 accent-accent"
              />
              <span className="text-xs text-gray-400">{Math.round(soundVolume * 100)}%</span>
            </div>
          )}
        </div>
      </section>

      {/* Data Management */}
      <section>
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-gray-400">数据管理</h3>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="rounded-md bg-gray-100 px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400"
          >
            导出数据 (JSON)
          </button>
          <button
            onClick={() => setShowClearModal(true)}
            className="rounded-md bg-error/10 px-4 py-2 text-sm text-error hover:bg-error/20"
          >
            清除所有数据
          </button>
        </div>
      </section>

      {/* About */}
      <section>
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-gray-400">关于</h3>
        <p className="text-sm text-gray-400">TypePractice v0.1.0 — 懂你弱点的打字私教</p>
      </section>

      {/* Clear data modal */}
      <Modal
        open={showClearModal}
        onClose={() => setShowClearModal(false)}
        title="确认清除"
        actions={
          <>
            <button
              onClick={() => setShowClearModal(false)}
              className="rounded-md bg-gray-100 px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400"
            >
              取消
            </button>
            <button
              onClick={handleClearData}
              className="rounded-md bg-error px-4 py-2 text-sm text-white hover:bg-error/90"
            >
              确认清除
            </button>
          </>
        }
      >
        <p>此操作将永久删除所有打字数据和进度，不可撤销。建议先导出数据备份。</p>
      </Modal>
    </div>
  );
}

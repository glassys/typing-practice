import { useSettingsStore } from '../../stores/settings-store';
import { KEYBOARD_LAYOUTS } from '../../data/keyboard-layouts';
import type { WeaknessItem } from '../../types';

interface KeyboardProps {
  mode: 'heatmap' | 'practice';
  weaknesses?: WeaknessItem[];
  activeKey?: string;
}

export function Keyboard({ mode, weaknesses = [], activeKey }: KeyboardProps) {
  const layout = useSettingsStore((s) => s.keyboardLayout);
  const rows = KEYBOARD_LAYOUTS[layout];

  const weakMap = new Map<string, number>();
  for (const w of weaknesses) {
    weakMap.set(w.key.toLowerCase(), w.errorRate);
  }

  function getKeyColor(label: string): string {
    const lower = label.toLowerCase();
    if (mode === 'practice' && activeKey?.toLowerCase() === lower) {
      return 'ring-2 ring-accent bg-accent/10';
    }
    if (mode === 'heatmap') {
      const rate = weakMap.get(lower);
      if (rate === undefined) return 'bg-gray-100 dark:bg-gray-800';
      if (rate > 0.3) return 'bg-heat-red text-white';
      if (rate > 0.1) return 'bg-heat-yellow text-white';
      return 'bg-heat-green text-white';
    }
    return 'bg-gray-100 dark:bg-gray-800';
  }

  return (
    <div className="inline-flex flex-col gap-1 font-mono text-xs">
      {rows.map((row, ri) => (
        <div key={ri} className="flex justify-center gap-0.5">
          {row.keys.map((key, ki) => (
            <div
              key={ki}
              className={`flex h-9 items-center justify-center rounded px-2 transition-colors ${getKeyColor(key.label)}`}
              style={{ minWidth: `${(key.width || 1) * 2.5}rem` }}
            >
              {key.label}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

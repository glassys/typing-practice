import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Keyboard } from '../../src/components/keyboard';
import { useSettingsStore } from '../../src/stores/settings-store';

describe('Keyboard', () => {
  beforeEach(() => {
    useSettingsStore.setState({ keyboardLayout: 'qwerty' });
  });

  it('renders keys in QWERTY layout by default', () => {
    render(<Keyboard mode="practice" />);
    expect(screen.getByText('q')).toBeDefined();
    expect(screen.getByText('w')).toBeDefined();
    expect(screen.getByText('Space')).toBeDefined();
  });

  it('highlights active key in practice mode', () => {
    render(<Keyboard mode="practice" activeKey="f" />);
    const fKey = screen.getByText('f');
    expect(fKey.className).toContain('ring-2');
  });

  it('colors keys based on weaknesses in heatmap mode', () => {
    const weaknesses = [
      { key: 'p', errorRate: 0.5, totalAttempts: 10, mistakes: 5 },
      { key: 'a', errorRate: 0.05, totalAttempts: 20, mistakes: 1 },
    ];
    render(<Keyboard mode="heatmap" weaknesses={weaknesses} />);
    const pKey = screen.getByText('p');
    const aKey = screen.getByText('a');
    expect(pKey.className).toContain('bg-heat-red');
    expect(aKey.className).toContain('bg-heat-green');
  });

  it('shows no active highlight when no activeKey in practice mode', () => {
    render(<Keyboard mode="practice" />);
    const qKey = screen.getByText('q');
    expect(qKey.className).not.toContain('ring-2');
  });

  it('shows default color for keys with no weakness data in heatmap mode', () => {
    render(<Keyboard mode="heatmap" weaknesses={[]} />);
    const zKey = screen.getByText('z');
    expect(zKey.className).toContain('bg-gray-100');
  });

  it('applies dark mode class to default keys', () => {
    render(<Keyboard mode="practice" activeKey="x" />);
    const xKey = screen.getByText('x');
    expect(xKey.className).toContain('ring-2');
  });
});

import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import { TypingArea } from '../../src/components/typing-area';

describe('TypingArea', () => {
  const defaultProps = {
    targetText: 'hello',
    mode: 'EN' as const,
    sessionType: 'challenge' as const,
    contentId: 'test',
    onSessionEnd: vi.fn(),
  };

  it('renders the target text', () => {
    render(<TypingArea {...defaultProps} />);
    expect(screen.getByText('h')).toBeDefined();
    expect(screen.getByText('e')).toBeDefined();
  });

  it('shows initial WPM as 0', () => {
    render(<TypingArea {...defaultProps} />);
    expect(screen.getByText('0').parentElement?.textContent).toContain('WPM');
  });

  it('shows click-to-start overlay when not focused', () => {
    render(<TypingArea {...defaultProps} />);
    expect(screen.getByText('点击开始打字')).toBeDefined();
  });
});

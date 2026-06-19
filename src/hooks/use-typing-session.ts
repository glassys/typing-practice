import { useRef, useState, useCallback, useEffect } from 'react';
import { createTypingSession } from '../core/typing-engine';
import type { TypingState, TypingMode, SessionType } from '../types';

interface UseTypingSessionOptions {
  targetText: string;
  mode: TypingMode;
  sessionType: SessionType;
  contentId: string;
  onSessionEnd: (state: TypingState) => void;
}

export function useTypingSession({ targetText, mode, sessionType, contentId, onSessionEnd }: UseTypingSessionOptions) {
  const engineRef = useRef(createTypingSession(targetText, mode));
  const [state, setState] = useState<TypingState>(engineRef.current.getState());
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Reset engine when target text changes
  useEffect(() => {
    engineRef.current = createTypingSession(targetText, mode);
    setState(engineRef.current.getState());
  }, [targetText, mode]);

  const handleKeydown = useCallback((e: KeyboardEvent) => {
    if (state.status === 'finished') return;

    // Ignore modifier-only keypresses
    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;

    // Handle Escape for pause/resume
    if (e.key === 'Escape') {
      e.preventDefault();
      if (state.status === 'running') {
        engineRef.current.pause();
      } else if (state.status === 'paused') {
        engineRef.current.resume();
      }
      setState(engineRef.current.getState());
      return;
    }

    // For paused state, ignore non-Escape keys
    if (state.status === 'paused' || state.status === 'idle') return;

    // Prevent paste and handle printable characters
    if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Tab' || e.key === 'Backspace') {
      e.preventDefault();
      const newState = engineRef.current.handleKey(e.key);
      setState(newState);

      if (newState.status === 'finished') {
        onSessionEnd(newState);
      }
    }
  }, [state.status, onSessionEnd]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isFocused) return;

    container.addEventListener('keydown', handleKeydown);
    return () => container.removeEventListener('keydown', handleKeydown);
  }, [handleKeydown, isFocused]);

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => {
    setIsFocused(false);
    if (state.status === 'running') {
      engineRef.current.pause();
      setState(engineRef.current.getState());
    }
  };

  const handleResume = () => {
    containerRef.current?.focus();
    if (state.status === 'paused') {
      engineRef.current.resume();
      setState(engineRef.current.getState());
    }
    setIsFocused(true);
  };

  return {
    state,
    containerRef,
    isFocused,
    handleFocus,
    handleBlur,
    handleResume,
  };
}

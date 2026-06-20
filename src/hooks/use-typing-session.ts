import { useRef, useState, useCallback, useEffect } from 'react';
import { createTypingSession } from '../core/typing-engine';
import { SoundManager } from '../core/sound-manager';
import type { TypingState, TypingMode, SessionType, TypingEngineOptions } from '../types';

interface UseTypingSessionOptions {
  targetText: string;
  mode: TypingMode;
  sessionType: SessionType;
  contentId: string;
  engineOptions?: TypingEngineOptions;
  onSessionEnd: (state: TypingState) => void;
}

export function useTypingSession({ targetText, mode, engineOptions, onSessionEnd }: UseTypingSessionOptions) {
  const engineRef = useRef(createTypingSession(targetText, mode, engineOptions));
  const [state, setState] = useState<TypingState>(engineRef.current.getState());
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Auto-focus container on mount so user can start typing immediately
  useEffect(() => {
    const timer = setTimeout(() => {
      containerRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Ref to keep latest onSessionEnd for stable callbacks
  const onSessionEndRef = useRef(onSessionEnd);
  onSessionEndRef.current = onSessionEnd;

  // Reset engine when target text changes
  useEffect(() => {
    // If there was an active session, notify the parent before discarding
    const currentState = stateRef.current;
    if (currentState.status === 'running' || currentState.status === 'paused') {
      onSessionEndRef.current(currentState);
    }

    engineRef.current = createTypingSession(targetText, mode, engineOptions);
    setState(engineRef.current.getState());
  }, [targetText, mode, engineOptions]);

  const handleKeydown = useCallback((e: KeyboardEvent) => {
    const currentState = stateRef.current;
    if (currentState.status === 'finished') return;

    // Ignore modifier-only keypresses
    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;

    // Handle Escape for pause/resume
    if (e.key === 'Escape') {
      e.preventDefault();
      if (currentState.status === 'running') {
        engineRef.current.pause();
      } else if (currentState.status === 'paused') {
        engineRef.current.resume();
      }
      setState(engineRef.current.getState());
      return;
    }

    // For paused state, ignore non-Escape keys. Idle state — first keystroke starts session.
    if (currentState.status === 'paused') return;

    // Handle Backspace — undo last keystroke
    if (e.key === 'Backspace') {
      e.preventDefault();
      const newState = engineRef.current.handleBackspace();
      setState(newState);
      return;
    }

    // Ignore other non-printable keys
    if (e.key === 'Tab' || e.key === 'Enter') return;

    // Handle printable characters
    if (e.key.length === 1) {
      e.preventDefault();
      const newState = engineRef.current.handleKey(e.key);
      setState(newState);

      if (newState.lastKeystroke?.isCorrect) {
        SoundManager.playKeypress();
      } else if (newState.lastKeystroke) {
        SoundManager.playError();
      }

      if (newState.status === 'finished') {
        SoundManager.playComplete();
        onSessionEndRef.current(newState);
      }
    }
  }, []); // stable deps — reads state from ref

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isFocused) return;

    container.addEventListener('keydown', handleKeydown);
    return () => container.removeEventListener('keydown', handleKeydown);
  }, [handleKeydown, isFocused]);

  const handleFocus = () => setIsFocused(true);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    const currentState = stateRef.current;
    if (currentState.status === 'running') {
      engineRef.current.pause();
      setState(engineRef.current.getState());
    }
  }, []); // stable — reads state from ref

  const handleResume = useCallback(() => {
    containerRef.current?.focus();
    const currentState = stateRef.current;
    if (currentState.status === 'paused') {
      engineRef.current.resume();
      setState(engineRef.current.getState());
    }
    setIsFocused(true);
  }, []); // stable — reads state from ref

  return {
    state,
    containerRef,
    isFocused,
    handleFocus,
    handleBlur,
    handleResume,
    engineRef,
  };
}

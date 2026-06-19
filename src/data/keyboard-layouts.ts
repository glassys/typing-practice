import type { KeyboardLayout } from '../types';

interface KeyDef {
  label: string;
  width?: number; // 1 = normal, 1.5 = wide, 2 = extra wide
}

interface KeyboardRow {
  keys: KeyDef[];
}

export const KEYBOARD_LAYOUTS: Record<KeyboardLayout, KeyboardRow[]> = {
  qwerty: [
    { keys: [
      { label: '`' }, { label: '1' }, { label: '2' }, { label: '3' }, { label: '4' },
      { label: '5' }, { label: '6' }, { label: '7' }, { label: '8' }, { label: '9' },
      { label: '0' }, { label: '-' }, { label: '=' }, { label: '⌫', width: 1.5 },
    ]},
    { keys: [
      { label: '↹', width: 1.5 }, { label: 'q' }, { label: 'w' }, { label: 'e' },
      { label: 'r' }, { label: 't' }, { label: 'y' }, { label: 'u' }, { label: 'i' },
      { label: 'o' }, { label: 'p' }, { label: '[' }, { label: ']' }, { label: '\\', width: 1.5 },
    ]},
    { keys: [
      { label: '⇪', width: 1.75 }, { label: 'a' }, { label: 's' }, { label: 'd' },
      { label: 'f' }, { label: 'g' }, { label: 'h' }, { label: 'j' }, { label: 'k' },
      { label: 'l' }, { label: ';' }, { label: "'" }, { label: '↩', width: 1.75 },
    ]},
    { keys: [
      { label: '⇧', width: 2.25 }, { label: 'z' }, { label: 'x' }, { label: 'c' },
      { label: 'v' }, { label: 'b' }, { label: 'n' }, { label: 'm' }, { label: ',' },
      { label: '.' }, { label: '/' }, { label: '⇧', width: 2.25 },
    ]},
    { keys: [
      { label: 'Space', width: 6 },
    ]},
  ],
  dvorak: [
    { keys: [
      { label: '`' }, { label: '1' }, { label: '2' }, { label: '3' }, { label: '4' },
      { label: '5' }, { label: '6' }, { label: '7' }, { label: '8' }, { label: '9' },
      { label: '0' }, { label: '[' }, { label: ']' }, { label: '⌫', width: 1.5 },
    ]},
    { keys: [
      { label: '↹', width: 1.5 }, { label: "'" }, { label: ',' }, { label: '.' },
      { label: 'p' }, { label: 'y' }, { label: 'f' }, { label: 'g' }, { label: 'c' },
      { label: 'r' }, { label: 'l' }, { label: '/' }, { label: '=' }, { label: '\\', width: 1.5 },
    ]},
    { keys: [
      { label: '⇪', width: 1.75 }, { label: 'a' }, { label: 'o' }, { label: 'e' },
      { label: 'u' }, { label: 'i' }, { label: 'd' }, { label: 'h' }, { label: 't' },
      { label: 'n' }, { label: 's' }, { label: '-' }, { label: '↩', width: 1.75 },
    ]},
    { keys: [
      { label: '⇧', width: 2.25 }, { label: ';' }, { label: 'q' }, { label: 'j' },
      { label: 'k' }, { label: 'x' }, { label: 'b' }, { label: 'm' }, { label: 'w' },
      { label: 'v' }, { label: 'z' }, { label: '⇧', width: 2.25 },
    ]},
    { keys: [{ label: 'Space', width: 6 }]},
  ],
  colemak: [
    { keys: [
      { label: '`' }, { label: '1' }, { label: '2' }, { label: '3' }, { label: '4' },
      { label: '5' }, { label: '6' }, { label: '7' }, { label: '8' }, { label: '9' },
      { label: '0' }, { label: '-' }, { label: '=' }, { label: '⌫', width: 1.5 },
    ]},
    { keys: [
      { label: '↹', width: 1.5 }, { label: 'q' }, { label: 'w' }, { label: 'f' },
      { label: 'p' }, { label: 'g' }, { label: 'j' }, { label: 'l' }, { label: 'u' },
      { label: 'y' }, { label: ';' }, { label: '[' }, { label: ']' }, { label: '\\', width: 1.5 },
    ]},
    { keys: [
      { label: '⇪', width: 1.75 }, { label: 'a' }, { label: 'r' }, { label: 's' },
      { label: 't' }, { label: 'd' }, { label: 'h' }, { label: 'n' }, { label: 'e' },
      { label: 'i' }, { label: 'o' }, { label: "'" }, { label: '↩', width: 1.75 },
    ]},
    { keys: [
      { label: '⇧', width: 2.25 }, { label: 'z' }, { label: 'x' }, { label: 'c' },
      { label: 'v' }, { label: 'b' }, { label: 'k' }, { label: 'm' }, { label: ',' },
      { label: '.' }, { label: '/' }, { label: '⇧', width: 2.25 },
    ]},
    { keys: [{ label: 'Space', width: 6 }]},
  ],
};

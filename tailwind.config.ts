import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: { light: '#FAFAFA', dark: '#1A1A1A' },
        text: { light: '#1A1A1A', dark: '#E5E5E5' },
        accent: '#333333',
        error: '#E5534B',
        heat: { green: '#40A764', yellow: '#D4A843', red: '#E5534B' },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;

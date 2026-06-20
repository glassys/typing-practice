import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './components/theme-provider';
import { SoundManager } from './core/sound-manager';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);

// Init AudioContext on first user interaction (browser requirement)
const initSound = () => {
  SoundManager.init();
  document.removeEventListener('click', initSound);
  document.removeEventListener('keydown', initSound);
};
document.addEventListener('click', initSound);
document.addEventListener('keydown', initSound);

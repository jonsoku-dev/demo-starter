import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app.tsx';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('index.html에 #root가 없습니다');

document.body.className = 'bg-surface text-text';
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

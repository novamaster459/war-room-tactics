import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Register PWA service worker
if ('serviceWorker' in navigator) {
  import('virtual:pwa-register').then(({ registerSW }) => {
    registerSW({
      onNeedRefresh() {
        console.log('[PWA] New content available, refresh to update.');
      },
      onOfflineReady() {
        console.log('[PWA] App ready to work offline.');
      },
    });
  }).catch(() => {
    // PWA registration not available in dev
  });
}

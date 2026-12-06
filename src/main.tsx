import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SCROLLIFY_LOGO_DATA_URL } from './assets/scrollifyLogoData';
import App from './App';
import './index.css';

const faviconEl = document.querySelector("link[rel='icon']");
if (faviconEl && !faviconEl.getAttribute('href')) {
  faviconEl.setAttribute('href', SCROLLIFY_LOGO_DATA_URL);
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SCROLLIFY_LOGO_DATA_URL } from './assets/scrollifyLogoData';
import App from './App';
import './index.css';

const faviconEl = document.querySelector("link[rel='icon']");
if (faviconEl) {
  faviconEl.setAttribute('href', SCROLLIFY_LOGO_DATA_URL);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

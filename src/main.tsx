import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { cevrimdisiHazirla } from './lib/cevrimdisi';
import './styles/tokens.css';
import './styles/global.css';

const kok = document.getElementById('kok');
if (!kok) throw new Error('#kok elemanı bulunamadı');

createRoot(kok).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// İnternet varken ders verisini ve kapak fotoğraflarını sessizce önbelleğe al:
// ağ kesildiğinde Keşfet, Harita, Defter ve dersler açılmaya devam eder.
window.setTimeout(() => {
  void cevrimdisiHazirla();
}, 3000);

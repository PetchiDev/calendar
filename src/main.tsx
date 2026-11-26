import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cinzel-decorative/700.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/lora/400.css';
import '@fontsource/lora/600.css';
import '@fontsource/noto-sans-tamil/400.css';
import '@fontsource/noto-sans-tamil/600.css';
import '@fontsource/noto-serif-tamil/400.css';
import '@fontsource/noto-serif-tamil/700.css';
import './styles/globals.css';
import { installChakra } from './lib/chakra';

installChakra();
document.documentElement.classList.add('js-ready');

const HERO_FONTS = ['700 1em "Noto Serif Tamil"', '400 1em "Noto Sans Tamil"', '700 1em "Cinzel Decorative"', '400 1em "Lora"', '600 1em "Lora"'];
const fontsReady = Promise.race([
  Promise.all(HERO_FONTS.map((font) => document.fonts.load(font, '\u0bb8\u0bcd\u0bb0\u0bc0 Aa'))).catch(() => undefined),
  new Promise((resolve) => setTimeout(resolve, 1500)),
]);

const showAssets = new URLSearchParams(window.location.search).has('assets');
const App = lazy(() => Promise.all([import('./app'), fontsReady]).then(([module]) => module));
const AssetGallery = lazy(() => import('./components/art/asset-gallery'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}>{showAssets ? <AssetGallery /> : <App />}</Suspense>
  </StrictMode>,
);

import './styles.css';

import { ScrollTrigger, initScroll, lockScroll, root } from './core';
import { runPreloader } from './preloader';
import { heroIntro } from './hero';
import { initServices } from './services';
import { initGallery } from './gallery';
import { initChrome } from './chrome';
import { initDialogs } from './dialogs';

/** Yield to the browser between setup steps so no single task runs long. */
const yieldTask = () => new Promise<void>((r) => setTimeout(r, 0));

async function boot() {
  initScroll();
  const loading = root.classList.contains('is-loading');
  if (loading) lockScroll(true);
  const intro = runPreloader();

  initDialogs();
  await yieldTask();
  initChrome();
  await yieldTask();
  initServices();
  await yieldTask();
  initGallery();

  await intro;
  lockScroll(false);
  heroIntro();
  ScrollTrigger.refresh();
}

boot();

// Recalculate pinned/sticky positions once fonts and images settle.
window.addEventListener('load', () => ScrollTrigger.refresh());

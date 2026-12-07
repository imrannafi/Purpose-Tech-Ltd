import { gsap, $, $$, root } from './core';
import { site } from '../content/site';

/**
 * Preloader: sphere + wordmark + 0–100 % counter, then the sphere zooms
 * through and the page fades in. Resolves when the hero should start its
 * entrance. Skipped on repeat visits in the same session and for reduced
 * motion (decided before first paint by the inline script in index.html).
 *
 * Motion notes: everything animates transform / opacity (plus a small blur on
 * the letters), the counter glides toward its target instead of stepping, and
 * the hand-off to the hero overlaps the overlay's dissolve so there is never a
 * dead frame between the two.
 */
export function runPreloader(): Promise<void> {
  const el = document.getElementById('preloader');
  if (!el || !root.classList.contains('is-loading')) return Promise.resolve();

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  const header = $('#site-header');
  const sphere = $('.pl-sphere', el);
  const word = $('.pl-word', el);
  const chars = $$('.pl-ch', el);
  const mark = $('.pl-mark', el);
  const num = $('.pl-num', el);
  const count = $('.pl-count', el);
  const bar = $('.pl-progress span', el);
  const setBar = gsap.quickSetter(bar, 'scaleX');
  const { minDuration, maxDuration } = site.preloader;

  // --- Real loading signals (fonts, window load, hero imagery) -------------
  let loaded = 0;
  const signals: Promise<unknown>[] = [
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise((r) => (document.readyState === 'complete' ? r(0) : window.addEventListener('load', r, { once: true }))),
    ...$$<HTMLImageElement>('.hero img').map((img) =>
      img.complete ? Promise.resolve() : new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }),
    ),
  ];
  signals.forEach((p) => p.then(() => loaded++));
  const total = signals.length;

  // --- Header skeleton resolves (logo wipe, then the pill fills ink) -------
  const brandParts = $$('.brand__mark, .brand__text', header);
  gsap.timeline()
    .add(() => header.classList.add('logo-in'), 0.6)
    .fromTo(brandParts, { clipPath: 'inset(0 100% 0 0)', filter: 'blur(6px)', x: -12 }, { clipPath: 'inset(0 0% 0 0)', filter: 'blur(0px)', x: 0, duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'clipPath,filter' }, 0.6)
    .add(() => header.classList.add('pill-in'), 1.2);

  // --- Entrance: sphere settles in, mark rises, letters sharpen L → R ------
  const em = parseFloat(getComputedStyle(word).fontSize) || 56;
  const mid = (chars.length - 1) / 2;
  // Tracking 0.35em → 0, done with per-letter translateX so layout never shifts.
  const spread = (k: number) => (i: number) => (i - mid) * em * k;
  gsap.set(chars, { x: spread(0.35) });

  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .fromTo(sphere, { scale: 0.86, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.6 }, 0)
    .fromTo(mark, { opacity: 0, y: 14, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 1.3 }, 0.2)
    .to(chars, { opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'power2.out', stagger: 0.07 }, 0.3)
    .to(chars, { x: 0, duration: 1.9 }, 0.3)
    .fromTo(count, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 1 }, 0.25);

  return new Promise((resolve) => {
    const t0 = performance.now();
    let last = t0;
    let shown = 0;
    let done = false;

    const frame = (now: number) => {
      const t = now - t0;
      const dt = Math.min(64, now - last);
      last = now;
      // Fast start, long ease-out (observed 4 → 44 → 80 → 95 → 100 %).
      const p = Math.min(1, t / minDuration);
      const curve = 4 + 96 * (1 - Math.pow(1 - p, 2.2));
      const ready = loaded >= total || t >= maxDuration;
      const cap = ready ? 100 : Math.min(94, 40 + (loaded / total) * 54);
      const target = Math.min(curve, cap);
      // Frame-rate independent glide toward the target: no visible jumps.
      shown += (target - shown) * (1 - Math.exp(-dt / 140));
      if (target >= 100 && shown > 99.6) shown = 100;
      num.textContent = String(Math.floor(shown));
      setBar(shown / 100);
      if (shown >= 100 && !done) { done = true; exit(); }
      else if (!done) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    const exit = () => {
      try { sessionStorage.setItem('pt-preloaded', '1'); } catch { /* private mode */ }
      const tl = gsap.timeline({ delay: 0.5 });
      el.classList.add('is-exiting');
      tl.to(count, { opacity: 0, y: 8, duration: 0.5, ease: 'power2.in' }, 0)
        // Letters drift apart from the centre outward and dissolve.
        .to(chars, { x: spread(0.6), opacity: 0, filter: 'blur(6px)', duration: 0.85, ease: 'power2.in', stagger: { each: 0.035, from: 'center' } }, 0.1)
        .to(mark, { opacity: 0, y: -12, scale: 0.96, duration: 0.7, ease: 'power2.in' }, 0.1)
        // The sphere slowly swells until it floods the screen.
        .to(sphere, { scale: 3.2, duration: 1.5, ease: 'expo.inOut' }, 0.15)
        .add(() => {
          root.classList.remove('is-loading');
          resolve();
        }, 1.05)
        .to(el, { opacity: 0, duration: 0.85, ease: 'power2.out' }, 1.05)
        .add(() => {
          el.classList.remove('is-exiting');
          el.remove();
        });
    };
  });
}

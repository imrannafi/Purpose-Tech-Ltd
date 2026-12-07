import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const EXPO_OUT = 'expo.out';
export const root = document.documentElement;
export const reduced = root.classList.contains('rm');
export const isDesktop = () => window.matchMedia('(min-width: 768px)').matches;

export const $ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => ctx.querySelector<T>(sel)!;
export const $$ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => Array.from(ctx.querySelectorAll<T>(sel));

// ------------------------------------------------------------ smooth scroll
export let lenis: Lenis | null = null;

export function initScroll() {
  // Mobile browsers resize the viewport as the address bar shows/hides; without
  // this, every resize re-measures pins mid-scroll and causes visible jumps.
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (reduced) return;
  // A slightly lower lerp gives a softer, more weighted glide; touch keeps
  // native momentum (Lenis default), which always feels right on phones.
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function lockScroll(lock: boolean) {
  if (lenis) lock ? lenis.stop() : lenis.start();
  else document.body.style.overflow = lock ? 'hidden' : '';
}

/** Smooth-scrolls to an absolute Y or element, honouring reduced motion. */
export function scrollToY(y: number, immediate = false) {
  if (lenis && !immediate) {
    // Duration scales with distance (short hops stay quick, long jumps don't
    // rush) and an in-out curve starts and lands softly.
    const distance = Math.abs(y - window.scrollY);
    const duration = Math.min(2.6, Math.max(1.1, distance / 2200));
    lenis.scrollTo(y, { duration, easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  } else window.scrollTo({ top: y, behavior: 'auto' });
}

// ------------------------------------------------------------------ counters
/**
 * Counts an element's text from 0 to `to` with an ease-out curve.
 * `onUpdate` receives progress 0..1 so rings / phase dots can follow.
 */
export function countUp(el: Element, to: number, opts: { duration?: number; from?: number; onUpdate?: (p: number) => void } = {}) {
  const state = { v: opts.from ?? 0 };
  gsap.killTweensOf(el);
  if (reduced) {
    el.textContent = String(to);
    opts.onUpdate?.(1);
    return;
  }
  return gsap.to(state, {
    v: to,
    duration: opts.duration ?? 1.6,
    ease: 'power3.out',
    onUpdate: () => {
      el.textContent = String(Math.round(state.v));
      opts.onUpdate?.(to === 0 ? 1 : state.v / to);
    },
  });
}

/** Runs `fn` once when `el` is at least `ratio` visible. */
export function onceVisible(el: Element, fn: () => void, ratio = 0.6) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting && e.intersectionRatio >= ratio) {
          io.disconnect();
          fn();
        }
      }
    },
    { threshold: [ratio] },
  );
  io.observe(el);
}

// ---------------------------------------------------------------- equalizer
/** Randomly re-levels each slider every 1–1.5 s while the group is on screen. */
export function startEqualizer(group: HTMLElement) {
  if (reduced) return;
  const fills = $$('.eq__fill', group);
  let visible = false;
  const timers: number[] = [];
  const tick = (fill: HTMLElement, i: number) => {
    if (visible) fill.style.setProperty('--h', (0.22 + Math.random() * 0.74).toFixed(2));
    // Each bar moves on its own 1.4–2 s rhythm; the CSS glide (1.2 s in-out)
    // nearly fills the gap, so bars flow from level to level without pausing.
    timers[i] = window.setTimeout(() => tick(fill, i), 1400 + Math.random() * 600);
  };
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(group);
  fills.forEach((f, i) => (timers[i] = window.setTimeout(() => tick(f, i), 400 + i * 220)));
}

// ------------------------------------------------------------- line reveal
export function revealLines(container: Element, opts: gsap.TweenVars = {}) {
  return gsap.fromTo(
    $$('.line__in', container),
    { yPercent: 105 },
    { yPercent: 0, duration: 1.1, ease: EXPO_OUT, stagger: 0.12, ...opts },
  );
}

import { gsap, $, $$, reduced, countUp, startEqualizer, EXPO_OUT } from './core';
import { site } from '../content/site';

/**
 * Hero entrance. Initial (hidden) states are applied here rather than in CSS
 * so the hero paints normally underneath the opaque preloader: that keeps
 * Largest Contentful Paint early while the visitor still sees the staged
 * entrance once the overlay dissolves.
 */
export function heroIntro() {
  const hero = $('.hero');
  const panel = $('.hero-panel', hero);
  const swirl = $('.hero-swirl', hero);
  const tiles = $$('.rail__tile', hero);
  const scrollBtn = $('.rail__scroll', hero);
  const navPills = $$('.nav-pill', hero);
  const utility = $$('.hero-utility > *', hero);
  const ctas = $$('.hero-ctas > *', hero);
  const titleLines = $$('.hero-title .line__in', hero);
  const tagline = $('.hero-tagline', hero);
  const widgets = $$('.hero-widgets > *, .counter-card', hero);
  const talk = $('.talk-pill', hero);
  const rail = $('.rail', hero);

  startCounterCard();
  $$('.hero .eq').forEach(startEqualizer);
  initParallax(hero, swirl);

  // Swirl video: frozen on its poster for reduced motion, paused off-screen.
  const video = $<HTMLVideoElement>('video', swirl);
  if (reduced) {
    video.removeAttribute('autoplay');
    video.pause();
    return;
  }
  new IntersectionObserver(([e]) => { e.isIntersecting ? video.play().catch(() => {}) : video.pause(); }).observe(video);

  // One continuous, overlapping sequence (~2.4 s). Only transform + opacity
  // are animated; the large swirl deliberately avoids blur filters, which are
  // the usual cause of dropped frames on big video layers.
  gsap.set([panel, rail], { opacity: 1 });
  const tl = gsap.timeline({ defaults: { ease: EXPO_OUT } });
  tl.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 1.1, ease: 'power2.out' }, 0)
    // The swirl unfurls from the centre: tight and turned, opening slowly to rest.
    .fromTo(swirl, { opacity: 0, scale: 0.7, rotate: -22 }, { opacity: 1, scale: 1, rotate: 0, duration: 3.2, ease: 'power3.out' }, 0)
    .fromTo([tiles[0], scrollBtn], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1 }, 0.2)
    .fromTo(navPills, { opacity: 0, y: -8, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 1.1, stagger: 0.08 }, 0.2)
    .fromTo(utility, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 1.1, stagger: 0.08 }, 0.3)
    .fromTo(ctas, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09 }, 0.35)
    .fromTo(titleLines, { yPercent: 108 }, { yPercent: 0, duration: 1.3, stagger: 0.14 }, 0.4)
    .fromTo(tagline, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.1 }, 0.6)
    .fromTo(widgets, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.3, stagger: 0.11, clearProps: 'transform' }, 0.7)
    .fromTo(tiles.slice(1), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09 }, 0.7)
    .fromTo(talk, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 1.1 }, 1.05);
}

/** Service-line slider in the bottom-right counter card. */
function startCounterCard() {
  const card = $('[data-counter-card]');
  if (!card) return;
  const pages = site.hero.counter.pages;
  const label = $('.counter-card__label', card);
  const num = $('.num', card);
  const suffix = $('.suffix', card);
  const caption = $('.counter-card__caption', card);
  const live = $('[data-counter-live]', card);
  const btns = $$<HTMLButtonElement>('.page-btn', card);
  let current = 0;
  let paused = false;
  let timer = 0;

  // Text that changes between pages crossfades (out ↑, in from ↓) instead of
  // swapping in a single frame; the count restarts as the new page fades in.
  const swapEls = [label, num.parentElement!, caption];
  const show = (i: number, announce = false, instant = false) => {
    current = i;
    const p = pages[i];
    btns.forEach((b, j) => {
      b.classList.toggle('is-active', j === i);
      b.setAttribute('aria-pressed', String(j === i));
    });
    if (announce) live.textContent = `${p.label.join(' ')}: ${p.value}${p.suffix} ${p.caption}`;
    const apply = () => {
      label.innerHTML = p.label.join('<br>');
      suffix.textContent = p.suffix;
      caption.textContent = p.caption;
      countUp(num, p.value, { duration: 1.5 });
    };
    if (instant || reduced) { apply(); return; }
    gsap.killTweensOf(swapEls);
    gsap.timeline()
      .to(swapEls, { opacity: 0, y: -6, duration: 0.32, ease: 'power2.in', stagger: 0.04 })
      .add(apply)
      .fromTo(swapEls, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.06 });
  };

  const schedule = () => {
    window.clearTimeout(timer);
    if (reduced) return;
    timer = window.setTimeout(() => {
      if (!paused && !document.hidden) show((current + 1) % pages.length);
      schedule();
    }, site.hero.counter.autoAdvanceMs);
  };

  btns.forEach((b, i) => b.addEventListener('click', () => { show(i, true); schedule(); }));
  card.addEventListener('pointerenter', () => (paused = true));
  card.addEventListener('pointerleave', () => (paused = false));
  card.addEventListener('focusin', () => (paused = true));
  card.addEventListener('focusout', () => (paused = false));
  new IntersectionObserver(([e]) => (paused = !e.isIntersecting || card.matches(':hover, :focus-within'))).observe(card);

  num.textContent = '0';
  show(0, false, true);
  schedule();
}

/** ±12 px mouse parallax on the swirl (desktop, fine pointer only). */
function initParallax(hero: HTMLElement, swirl: HTMLElement) {
  if (reduced || !window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches) return;
  const target = $('video', swirl);
  // Long, soft follow so the swirl drifts rather than tracks the cursor.
  const qx = gsap.quickTo(target, 'x', { duration: 2, ease: 'power2.out' });
  const qy = gsap.quickTo(target, 'y', { duration: 2, ease: 'power2.out' });
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    qx(((e.clientX - r.left) / r.width - 0.5) * 24);
    qy(((e.clientY - r.top) / r.height - 0.5) * 24);
  });
  hero.addEventListener('pointerleave', () => { qx(0); qy(0); });
}

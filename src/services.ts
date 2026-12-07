import { gsap, ScrollTrigger, $, $$, reduced, root, countUp, startEqualizer, onceVisible, EXPO_OUT } from './core';

const isMobile = () => window.matchMedia('(max-width: 767px)').matches;

/**
 * Builds an entrance timeline only when its trigger approaches the viewport
 * (top edge at the viewport bottom, so the "from" state is applied while still
 * off-screen), then plays it at `start`. Until then the content sits in its
 * final, fully readable state, which keeps contrast audits and assistive tech
 * reading the real page instead of mid-animation styles.
 */
function armOnApproach(trigger: Element, start: string | (() => string), build: (tl: gsap.core.Timeline) => void) {
  ScrollTrigger.create({
    trigger,
    start: 'top bottom',
    once: true,
    onEnter: () => {
      const tl = gsap.timeline({ paused: true });
      build(tl);
      tl.progress(0);
      ScrollTrigger.create({ trigger, start, once: true, onEnter: () => tl.play() });
    },
  });
}

/** Sticky top (px) of a card as resolved by CSS. */
export function stickyTop(card: HTMLElement) {
  return parseFloat(getComputedStyle(card).top) || 0;
}

export function initServices() {
  const statement = $('.statement');
  const cards = $$('.svc-card');
  const anchors = $$('.card-anchor');

  // --- statement height drives where the cards dock -----------------------
  const measure = () => {
    root.style.setProperty('--stmt-h', `${statement.offsetHeight}px`);
    // Phones: cards are content-height; make sure a tall card can still be read
    // in full by letting its sticky top go negative when needed.
    cards.forEach((c, i) => {
      if (isMobile() && !reduced) {
        const want = 72 + i * 10;
        const fit = window.innerHeight - c.offsetHeight - 10;
        c.style.setProperty('--sticky-top', `${Math.min(want, fit)}px`);
      } else c.style.removeProperty('--sticky-top');
    });
  };
  measure();
  new ResizeObserver(() => { measure(); ScrollTrigger.refresh(); }).observe(statement);
  window.addEventListener('resize', measure);

  // --- counters, rings and phase dots (play once, ≥60 % in view) ---------
  cards.forEach((card) => {
    const nums = $$('.num[data-count]', card);
    const ring = card.querySelector<SVGCircleElement>('.ring__arc');
    const phases = $$('.phase__fill', card);
    const run = () =>
      nums.forEach((n) =>
        countUp(n, Number(n.dataset.count), {
          duration: 1.5,
          onUpdate: (p) => {
            if (ring) ring.style.strokeDashoffset = String(100 - p * 100);
            // Plan, Design, Build fill fully in turn; Support ends half-filled (ongoing).
            phases.forEach((f, i) => {
              const local = Math.max(0, Math.min(1, p * 4 - i));
              f.style.transform = `scaleX(${i === 3 ? local * 0.5 : local})`;
            });
          },
        }),
      );
    if (reduced) run();
    else onceVisible(card.querySelector('.svc-card__media') ?? card, run, 0.6);
    $$('.eq', card).forEach(startEqualizer);
  });

  if (reduced) return;

  // --- statement: line masks, dot → chip, ghost pills turn solid ---------
  armOnApproach(statement, 'top 85%', (stl) => stl.fromTo($$('.line__in', statement), { yPercent: 108 }, { yPercent: 0, duration: 1.3, stagger: 0.14, ease: EXPO_OUT })
    .fromTo($$('.chip', statement), { scale: 0.22 }, { scale: 1, duration: 1.2, stagger: 0.14, ease: 'expo.inOut' }, 0.2)
    .fromTo($$('.chip svg', statement), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.7, stagger: 0.14, ease: 'power2.out' }, 0.75)
    .fromTo($$('.statement__ctas .pill', statement), { opacity: 0.3, y: 10, filter: 'grayscale(1) brightness(1.6)' }, { opacity: 1, y: 0, filter: 'grayscale(0) brightness(1)', duration: 1.3, stagger: 0.12, ease: 'power2.out', clearProps: 'filter' }, 0.45));

  // --- card entrances ------------------------------------------------------
  cards.forEach((card, i) => {
    const tag = $('.tag', card);
    const lines = $$('.svc-card__title .line__in', card);
    const body = $('.svc-card__body', card);
    const floats = $$<HTMLElement>('.float', card);
    const extras = $$('.ring-icons li, .team, .img-actions', card);
    armOnApproach(anchors[i], () => `top ${isMobile() ? '70%' : `${stickyTop(card) + window.innerHeight * 0.45}px`}`, (tl) => {
    tl.fromTo(tag, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.1, ease: EXPO_OUT }, 0)
      .fromTo(lines, { yPercent: 108, color: '#B9BFCC' }, { yPercent: 0, color: '#0B1430', duration: 1.3, stagger: 0.13, ease: EXPO_OUT }, 0.1)
      .fromTo(body, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.1, ease: EXPO_OUT }, 0.3)
      .fromTo($('.svc-card__img img', card), { scale: 1.14 }, { scale: 1, duration: 2, ease: EXPO_OUT }, 0);
    floats.forEach((f, j) => {
      const from = Number(f.dataset.float ?? 10);
      const rest = Number(f.dataset.floatRest ?? 0);
      tl.fromTo(f, { opacity: 0, rotate: from, scale: 0.94, y: 26 }, { opacity: 1, rotate: rest, scale: 1, y: 0, duration: 1.6, ease: EXPO_OUT }, 0.3 + j * 0.14);
    });
    if (extras.length) tl.fromTo(extras, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: EXPO_OUT }, 0.5);
    });

    // Image parallax (~±20 px) inside its fixed frame, lightly smoothed.
    gsap.fromTo($('.svc-card__img img', card), { yPercent: 3 }, {
      yPercent: -3, ease: 'none',
      scrollTrigger: { trigger: anchors[i], start: 'top bottom', end: () => `+=${window.innerHeight * 1.6}`, scrub: 0.8 },
    });
  });

  // --- depth: older cards shrink as newer ones slide over them -----------
  // quickTo eases each card toward its target scale, so the stack settles
  // softly instead of tracking every scroll tick one-to-one.
  const progress = cards.map(() => 0);
  const setters = cards.map((c) => gsap.quickTo(c, 'scale', { duration: 0.6, ease: 'power3.out' }));
  const apply = () => {
    cards.forEach((_, j) => {
      let depth = 0;
      for (let k = j + 1; k < cards.length; k++) depth += progress[k];
      // 1 card in front → 93 %, 2 cards → 85 % (measured on the reference).
      const scale = depth <= 1 ? 1 - 0.07 * depth : 0.93 - 0.08 * (depth - 1);
      setters[j](scale);
    });
  };
  cards.forEach((card, k) => {
    if (k === 0) return;
    ScrollTrigger.create({
      trigger: anchors[k],
      start: 'top bottom',
      end: () => `top ${stickyTop(card)}px`,
      onUpdate: (self) => { progress[k] = self.progress; apply(); },
      onRefresh: (self) => { progress[k] = self.progress; apply(); },
    });
  });
}

import { gsap, ScrollTrigger, $, $$, reduced, EXPO_OUT } from './core';

/** Stage-A column widths (percent of content width) measured at 1150 px. */
const STAGE_A = [24.6, 24.6, 15.7, 24.6];
/** Filmstrip item widths measured at the 1280 px recording width. */
const STAGE_B = [127, 127, 80, 130, 111, 128, 82, 128, 65];

type Pos = { x: number; y: number; s: number };
interface Layout { base: { w: number; h: number }[]; A: Pos[]; B: Pos[]; drift: number }

export function initGallery() {
  const section = $('.solutions');
  const pin = $('.gallery-pin', section);
  const list = $('.gallery', section);
  const items = $$('.g-item', section);
  const wm = $('.watermark__text', section);

  // ----- watermark fitted to the full content width ------------------------
  const fitWatermark = () => {
    wm.style.fontSize = '100px';
    const natural = wm.scrollWidth || 1;
    const avail = Math.min(pin.clientWidth - (window.innerWidth < 768 ? 32 : window.innerWidth * 0.08), 1760);
    wm.style.removeProperty('font-size');
    section.style.setProperty('--wm-size', `${(avail / natural) * 100}px`);
  };
  fitWatermark();
  document.fonts?.ready.then(fitWatermark);
  window.addEventListener('resize', fitWatermark);

  // ----- phone carousel progress dots -------------------------------------
  const dots = $$('.gallery-dots span', section);
  list.addEventListener('scroll', () => {
    const mid = list.scrollLeft + list.clientWidth / 2;
    let best = 0, bestD = Infinity;
    items.forEach((it, i) => {
      const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === best));
  }, { passive: true });

  if (reduced) return;

  const ratios = items.map((it) => parseFloat(it.style.getPropertyValue('--r')) || 1);
  const labels = $$('.g-item__label', section);
  const bar = $('.gallery-bar', section);
  const allBtn = $('.gallery-bar__all', section);

  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', () => {
    let L: Layout = computeLayout();

    function computeLayout(): Layout {
      const vw = pin.clientWidth;
      const vh = pin.clientHeight;
      const W = Math.min(vw, 1760);
      const ox = (vw - W) / 2;
      const margin = W * 0.04;
      const gap = (W * 15) / 1150;
      const wmBottom = wm.getBoundingClientRect().height + vh * 0.015;
      const bottom = vh - Math.max(vh * 0.14, 86);

      // Stage A: four bottom-aligned cards.
      const sumFr = STAGE_A.reduce((a, b) => a + b, 0);
      const avail = W - 2 * margin - 3 * gap;
      let aw = STAGE_A.map((f) => (avail * f) / sumFr);
      let ah = aw.map((w, i) => w / ratios[i]);
      const maxH = Math.max(120, bottom - wmBottom - 44);
      const fit = Math.min(1, maxH / Math.max(...ah));
      aw = aw.map((w) => w * fit);
      ah = ah.map((h) => h * fit);
      const rowA = aw.reduce((a, b) => a + b, 0) + 3 * gap;
      let x = ox + (W - rowA) / 2;
      const A: Pos[] = [];
      const base: { w: number; h: number }[] = [];
      aw.forEach((w, i) => {
        A.push({ x, y: bottom - ah[i], s: 1 });
        base.push({ w, h: ah[i] });
        x += w + gap;
      });

      // Stage B: nine-item filmstrip, centred on 55 % of the viewport height.
      const k = W / 1280;
      const bw = STAGE_B.map((w) => w * k);
      const bGap = 10 * k;
      const rowB = bw.reduce((a, b) => a + b, 0) + 8 * bGap;
      const sAvg = bw.slice(0, 4).reduce((a, w, i) => a + w / aw[i], 0) / 4;
      // Items 5–9 share the same "large" scale family so they shrink in step.
      for (let i = 4; i < items.length; i++) {
        const w = bw[i] / sAvg;
        base.push({ w, h: w / ratios[i] });
      }
      let ax = vw + 60;
      for (let i = 4; i < items.length; i++) {
        A.push({ x: ax, y: bottom - base[i].h, s: 1 });
        ax += base[i].w + gap;
      }
      const B: Pos[] = [];
      let bx = ox + (W - rowB) / 2;
      const cy = vh * 0.55;
      bw.forEach((w, i) => {
        const h = w / ratios[i];
        B.push({ x: bx, y: cy - h / 2, s: w / base[i].w });
        bx += w + bGap;
      });
      return { base, A, B, drift: W * 0.025 };
    }

    const applyBase = () => items.forEach((it, i) => {
      it.style.setProperty('--w', `${L.base[i].w}px`);
      it.style.setProperty('--h', `${L.base[i].h}px`);
    });
    applyBase();
    const onRefreshInit = () => { L = computeLayout(); applyBase(); };
    ScrollTrigger.addEventListener('refreshInit', onRefreshInit);

    const ax = (i: number) => L.A[i].x, ay = (i: number) => L.A[i].y;
    const bx = (i: number) => L.B[i].x, by = (i: number) => L.B[i].y, bs = (i: number) => L.B[i].s;

    // Watermark rises into place as the section arrives.
    gsap.fromTo(wm.parentElement!, { yPercent: 70, opacity: 0 }, {
      yPercent: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: section, start: 'top 95%', end: 'top top', scrub: 1.2 },
    });

    // Four cards rise with a stagger; bottom bar fades in.
    const inners = $$('.g-item__inner', section).slice(0, 4);
    const enter = gsap.timeline({ paused: true });
    enter.fromTo(inners, { y: () => window.innerHeight * 0.7, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: 'power4.out', stagger: 0.1 }, 0)
      .fromTo(inners.map((n) => $('img', n)), { scale: 1.15 }, { scale: 1, duration: 1.9, ease: EXPO_OUT, stagger: 0.1 }, 0)
      .fromTo(bar, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1, ease: EXPO_OUT }, 0.4)
      .fromTo(allBtn, { backgroundColor: '#C9CDD6' }, { backgroundColor: '#0B1430', duration: 1.1, ease: 'power2.out', clearProps: 'backgroundColor' }, 0.55);
    ScrollTrigger.create({
      trigger: section, start: 'top 40%',
      onEnter: () => enter.play(),
      onLeaveBack: () => enter.reverse(),
    });

    // Pinned, scrubbed, fully reversible morph: 4 cards → filmstrip → 4 cards.
    gsap.set(items, { x: ax, y: ay, scale: 1 });
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${window.innerHeight * 3}`,
        pin,
        scrub: 1.2, // weighted catch-up: the morph glides behind the scroll
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    });
    tl.to(labels, { opacity: 0, duration: 0.6, ease: 'none' }, 1.4)
      .fromTo(items, { x: ax, y: ay, scale: 1 }, { x: bx, y: by, scale: bs, duration: 2.6, stagger: 0.04, ease: 'power3.inOut' }, 1.7)
      // The drift eases in and out of the hold so the strip never stops dead.
      .to(list, { x: () => -L.drift, duration: 2.2, ease: 'sine.inOut' }, 4.1)
      .fromTo(items, { x: bx, y: by, scale: bs }, { x: ax, y: ay, scale: 1, duration: 2.6, stagger: { each: 0.04, from: 'end' }, ease: 'power3.inOut', immediateRender: false }, 6.2)
      .to(list, { x: 0, duration: 2.6, ease: 'power3.inOut' }, 6.2)
      .to(labels, { opacity: 1, duration: 0.6, ease: 'none' }, 8.4)
      .to({}, { duration: 0.8 }, 9.2);

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
      items.forEach((it) => { it.style.removeProperty('--w'); it.style.removeProperty('--h'); });
    };
  });
}

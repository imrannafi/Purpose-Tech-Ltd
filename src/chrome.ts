import { gsap, ScrollTrigger, $, $$, reduced, scrollToY } from './core';
import { stickyTop } from './services';

/** Document Y to scroll to for a hash target (sticky cards dock exactly). */
function targetY(id: string): number | null {
  if (id === 'top' || id === '') return 0;
  const el = document.getElementById(id);
  if (!el) return null;
  const y = el.getBoundingClientRect().top + window.scrollY;
  if (el.classList.contains('card-anchor')) {
    const card = el.nextElementSibling as HTMLElement | null;
    return y - (card ? stickyTop(card) : 0) + 2;
  }
  if (id === 'contact') return document.documentElement.scrollHeight - window.innerHeight;
  if (id === 'services') return y + window.innerHeight * 0.12;
  return y;
}

export function goTo(hash: string) {
  const id = hash.replace(/^#/, '');
  if (id === 'main') {
    const main = document.getElementById('main')!;
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
    scrollToY(targetY('services') ?? 0);
    return;
  }
  const y = targetY(id);
  if (y == null) return;
  scrollToY(y);
}

export function initChrome() {
  // ----- in-page anchors -------------------------------------------------
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const hash = a.getAttribute('href')!;
    if (hash === '#') return;
    e.preventDefault();
    const dialog = a.closest('dialog');
    if (dialog?.open) dialog.close();
    goTo(hash);
    if (hash !== '#main') history.replaceState(null, '', hash === '#top' ? location.pathname : hash);
  });

  // ----- active section: hero nav pills, rail tiles, menu links ----------
  const markers: [string, () => HTMLElement | null][] = [
    ['top', () => $('.hero')],
    ['services', () => $('#services')],
    ['service-erp', () => document.getElementById('service-erp')],
    ['service-mobile', () => document.getElementById('service-mobile')],
    ['service-custom', () => document.getElementById('service-custom')],
    ['solutions', () => $('#solutions')],
    ['contact', () => $('#contact')],
  ];
  const navEls = $$<HTMLElement>('[data-section]');
  const update = () => {
    const line = window.innerHeight * 0.55;
    let current = 'top';
    let currentService = '';
    for (const [id, get] of markers) {
      const el = get();
      if (!el) continue;
      if (el.getBoundingClientRect().top < line) {
        if (id.startsWith('service-')) currentService = id;
        else current = id;
      }
    }
    if (current !== 'services') currentService = current === 'top' ? '' : currentService;
    navEls.forEach((n) => {
      const s = n.dataset.section!;
      const on = s === current || s === currentService || (s === 'top' && current === 'top');
      n.classList.toggle('is-active', on);
      if (n.classList.contains('nav-pill')) on ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current');
    });
  };
  let raf = 0;
  window.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
  update();

  // ----- rail hairline draws page progress -------------------------------
  const progress = document.querySelector<HTMLElement>('.rail__progress');
  if (progress) {
    const set = gsap.quickSetter(progress, 'scaleY');
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => set(self.progress) });
  }

  // ----- header slides away as the footer band arrives -------------------
  if (!reduced) {
    const brand = $('.site-header .brand');
    const pill = $('.site-header .header-actions');
    const exit = gsap.timeline({ paused: true, defaults: { duration: 1, ease: 'power3.inOut' } });
    exit.to(brand, { yPercent: -220, filter: 'blur(6px)', opacity: 0 }, 0)
      .to(pill, { yPercent: -220, scale: 0.75, opacity: 0 }, 0.08);
    ScrollTrigger.create({
      trigger: '.footer',
      start: 'top 80%',
      onEnter: () => exit.play(),
      onLeaveBack: () => exit.reverse(),
    });

    // Footer band rises from the bottom edge.
    gsap.fromTo('.footer-band__group', { y: 60, opacity: 0 }, {
      y: 0, opacity: 1, ease: 'power2.out',
      scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'top 50%', scrub: 1.2 },
    });
    // Footer columns follow in a soft stagger once the body is in view.
    gsap.fromTo('.footer-col, .footer-bottom', { opacity: 0, y: 24 }, {
      opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: '.footer-body', start: 'top 85%', once: true },
    });

    // Intro strip: three blocks fade up, staggered left → right.
    gsap.fromTo('.intro__col', { opacity: 0, y: 22 }, {
      opacity: 1, y: 0, duration: 1.2, stagger: 0.15, ease: 'expo.out',
      scrollTrigger: { trigger: '.intro', start: 'top 85%', once: true },
    });
  }
}

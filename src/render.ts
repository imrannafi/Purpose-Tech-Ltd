/**
 * Pure string renderer: turns content/site.ts into the page markup.
 * Runs at build time (vite.config.ts) so the HTML ships fully rendered.
 * Keep this file free of DOM APIs.
 */
import type { Site, Solution } from '../content/site';
import { icon } from './icons.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SHIELD_RATIO = 391 / 473; // width / height of the trimmed shield artwork
const shield = (h: number, cls = '', alt = '') =>
  `<img class="${cls}" src="/brand/shield-128.webp" width="${Math.round(h * SHIELD_RATIO)}" height="${h}" alt="${esc(alt)}" decoding="async">`;

const lines = (arr: string[], cls = 'line') =>
  arr.map((l) => `<span class="${cls}"><span class="line__in">${l}</span></span>`).join('');

const dot = '<span class="dot" aria-hidden="true"></span>';

/** Five equalizer sliders (hero card and service card 1). */
const equalizer = (cls = '') =>
  `<span class="eq ${cls}" aria-hidden="true">${[0.55, 0.8, 0.4, 0.95, 0.65]
    .map((v) => `<span class="eq__bar"><span class="eq__fill" style="--h:${v}"><span class="eq__knob"></span></span></span>`)
    .join('')}</span>`;

const lockup = (site: Site, cls = '') => `<div class="lockup ${cls}">
  ${shield(72, 'lockup__mark', site.name + ' logo')}
  <div class="lockup__text"><span class="lockup__word">PURPOSE TECH LTD.</span><span class="lockup__tag">${esc(site.tagline)}</span></div>
</div>`;

// ---------------------------------------------------------------- preloader
const preloader = (site: Site) => `
<div class="preloader" id="preloader" aria-hidden="true">
  <div class="pl-ripple"></div>
  <div class="pl-stage">
    <div class="pl-sphere">
      <div class="pl-sphere__rim"></div>
      <div class="pl-content">
        ${shield(64, 'pl-mark')}
        <div class="pl-word">${[...site.preloader.word]
          .map((ch) => `<span class="pl-ch">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`)
          .join('')}</div>
      </div>
    </div>
  </div>
  <div class="pl-count"><span><span class="pl-num">0</span>%</span><span class="pl-progress"><span></span></span></div>
</div>`;

// ------------------------------------------------------------------- header
const header = (site: Site) => `
<header class="site-header" id="site-header">
  <a class="brand" href="#top" aria-label="${esc(site.name)}, back to top">
    <span class="brand__skel" aria-hidden="true"></span>
    <img class="brand__mark" src="/brand/shield-64.png" width="26" height="32" alt="" decoding="async">
    <span class="brand__text">${esc(site.shortName)}</span>
  </a>
  <div class="header-actions">
    <button type="button" class="pill pill--ink header-contact" data-contact>Contact Us</button>
    <button type="button" class="icon-btn menu-btn" data-menu aria-label="Open menu" aria-haspopup="dialog">${icon('menu', 20)}</button>
  </div>
</header>`;

// --------------------------------------------------------------------- hero
const hero = (site: Site) => {
  const h = site.hero;
  const first = h.counter.pages[0];
  return `
<section class="hero" id="top" aria-label="Introduction">
  <nav class="rail" aria-label="Section shortcuts">
    <ul class="rail__list">
      ${site.rail
        .map(
          (r, i) => `<li><a class="rail__tile${i === 0 ? ' is-active' : ''}" href="${r.href}" data-section="${r.href.slice(1)}" aria-label="${esc(r.label)}">${icon(r.icon, 18, 1.4)}</a>${
            i === 0 ? '<span class="rail__line" aria-hidden="true"><span class="rail__progress"></span></span>' : ''
          }</li>`,
        )
        .join('')}
    </ul>
    <a class="rail__scroll" href="#services" aria-label="Scroll to services">
      <span class="rail__scroll-mark">${shield(26, '')}</span>
      ${icon('arrowDown', 16, 1.25, 'rail__scroll-arrow')}
    </a>
  </nav>

  <div class="hero-panel">
    <div class="hero-swirl" aria-hidden="true">
      <video class="hero-swirl__video" muted loop playsinline disablepictureinpicture preload="metadata"
        poster="/media/hero-swirl-poster.webp" width="960" height="720" tabindex="-1">
        <source src="/media/hero-swirl-sm.webm" type="video/webm" media="(max-width: 767px)">
        <source src="/media/hero-swirl-sm.mp4" type="video/mp4" media="(max-width: 767px)">
        <source src="/media/hero-swirl.webm" type="video/webm">
        <source src="/media/hero-swirl.mp4" type="video/mp4">
      </video>
    </div>

    <nav class="hero-nav" aria-label="Primary">
      ${site.nav
        .map(
          (n, i) => `<a class="nav-pill${i === 0 ? ' is-active' : ''}" href="${n.href}" data-section="${n.href.slice(1)}"${i === 0 ? ' aria-current="true"' : ''}><span>${esc(n.label)}</span>${icon(n.icon, 15, 1.4)}</a>`,
        )
        .join('')}
    </nav>

    <div class="hero-notch">
      <div class="hero-utility">
        <button type="button" class="circle circle--tint" data-contact aria-label="Get help from our team">${icon('help', 17, 1.4)}</button>
        <button type="button" class="circle circle--outline" data-contact aria-label="Talk to our team">${icon('user', 17, 1.4)}</button>
      </div>
    </div>

    <p class="hero-tagline">${h.tagline.map(esc).join('<br>')}</p>

    <div class="hero-main">
      <div class="hero-ctas">
        <button type="button" class="pill pill--tint" data-contact>${esc(h.primary)}</button>
        <a class="pill pill--outline" href="#services">${esc(h.secondary)}</a>
      </div>
      <h1 class="hero-title">${lines(h.h1)}</h1>
    </div>

    <div class="hero-widgets">
      <a class="widget eq-card" href="${h.systemsCard.href}">
        <span class="eq-card__title">${h.systemsCard.title.map(esc).join('<br>')}</span>
        <span class="arrow-btn" aria-hidden="true">${icon('arrowDownRight', 16, 1.6)}</span>
        ${equalizer()}
      </a>
      <a class="widget tile" href="${h.tile.href}" aria-label="${esc(h.tile.label)}">
        <img src="${h.tile.image}" width="224" height="250" alt="${esc(h.tile.alt)}" decoding="async">
        <span class="arrow-btn arrow-btn--sm" aria-hidden="true">${icon('arrowDownRight', 14, 1.6)}</span>
      </a>
    </div>

    <button type="button" class="talk-pill" data-contact>
      <span class="talk-pill__avatar">${shield(20, '')}</span>
      <span class="talk-pill__label">${esc(h.talk)}</span>${dot}
    </button>

    <div class="widget counter-card" data-counter-card role="group" aria-roledescription="slider" aria-label="Our service lines">
      <div class="counter-card__top">
        <span class="counter-card__label">${first.label.map(esc).join('<br>')}</span>
        ${icon('barChart', 16, 1.4)}
      </div>
      <div class="counter-card__value"><span class="num" aria-hidden="true">${first.value}</span><span class="suffix" aria-hidden="true">${esc(first.suffix)}</span></div>
      <p class="counter-card__caption">${esc(first.caption)}</p>
      <p class="sr-only" aria-live="polite" data-counter-live>${esc(first.label.join(' '))}: ${first.value}${esc(first.suffix)} ${esc(first.caption)}</p>
      <div class="counter-card__pages">
        ${h.counter.pages
          .map(
            (p, i) => `<button type="button" class="page-btn${i === 0 ? ' is-active' : ''}" data-page="${i}" aria-pressed="${i === 0}" aria-label="Show ${esc(p.label.join(' '))}">${String(i + 1).padStart(2, '0')}</button>`,
          )
          .join('')}
      </div>
    </div>
  </div>
</section>`;
};

// ----------------------------------------------------------------- services
const serviceCard = (site: Site, idx: number) => {
  const s = site.services[idx] as any;
  let widgets = '';
  if (s.id === 'erp') {
    widgets = `
      <div class="float stat-card" data-float="-10">
        <div class="stat-card__value"><span class="num" data-count="${s.stat.value}" aria-hidden="true">0</span><span aria-hidden="true">${s.stat.suffix}</span></div>
        ${equalizer('eq--sm')}
        <p class="stat-card__caption">${s.stat.caption.map(esc).join('<br>')}</p>
        <span class="sr-only">${s.stat.value}${s.stat.suffix} ${esc(s.stat.caption.join(' '))}</span>
      </div>
      <div class="float float-pill" data-float="8" data-float-rest="4">
        <span class="float-pill__icon">${icon('trendingUp', 15, 1.6)}</span>
        <span>${esc(s.pill)}</span>${dot}
      </div>`;
  } else if (s.id === 'mobile') {
    widgets = `
      <ul class="ring-icons" aria-hidden="true">
        <li>${icon('smartphone', 16, 1.4)}</li><li>${icon('layout', 16, 1.4)}</li><li>${icon('shieldCheck', 16, 1.4)}</li>
      </ul>
      <div class="float ring" data-float="-8">
        <svg class="ring__svg" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="50" class="ring__track"/>
          <circle cx="60" cy="60" r="50" class="ring__arc" pathLength="100"/>
        </svg>
        <div class="ring__center">
          <span class="ring__value"><span class="num" data-count="${s.stat.value}" aria-hidden="true">0</span></span>
          <span class="ring__caption">${s.stat.caption.map(esc).join('<br>')}</span>
        </div>
        <span class="sr-only">${s.stat.value} ${esc(s.stat.caption.join(' '))}</span>
      </div>
      <div class="team">
        <span class="team__label">${esc(s.team.label)}</span>
        <span class="team__avatars" aria-hidden="true">${s.team.initials.map((t: string, i: number) => `<span class="avatar avatar--${i}">${esc(t)}</span>`).join('')}</span>
      </div>`;
  } else {
    widgets = `
      <div class="float ink-card" data-float="8">
        <span class="ink-card__marker" aria-hidden="true">•••</span>
        <ul class="phases">${s.phases
          .map((p: string, i: number) => `<li class="phase" style="--i:${i}" title="${esc(p)}"><span class="phase__fill"></span><span class="sr-only">${esc(p)}</span></li>`)
          .join('')}</ul>
        <div class="ink-card__value"><span class="num" data-count="${s.stat.value}" aria-hidden="true">0</span><span aria-hidden="true">${s.stat.suffix}</span></div>
        <p class="ink-card__caption">${s.stat.caption.map(esc).join('<br>')}</p>
        <span class="sr-only">${s.stat.value}${s.stat.suffix} ${esc(s.stat.caption.join(' '))}. Phases: ${esc(s.phases.join(', '))}.</span>
      </div>
      <div class="img-actions">
        <button type="button" class="circle circle--white" data-contact aria-label="Ask a question about custom software">${icon('help', 16, 1.4)}</button>
        <button type="button" class="circle circle--ink" data-contact data-interest="Custom Software" aria-label="Talk to our team about custom software">${icon('user', 16, 1.4)}</button>
      </div>`;
  }
  return `
    <span class="card-anchor" id="service-${s.id}" data-card-index="${idx}"></span>
    <article class="svc-card svc-card--${s.tone}" style="--i:${idx}" data-card="${s.id}" aria-labelledby="svc-${s.id}-title">
      <div class="svc-card__inner">
        <div class="svc-card__text">
          <span class="tag">${esc(s.tag)}</span>
          <h3 class="svc-card__title" id="svc-${s.id}-title">${lines(s.title)}</h3>
          <p class="svc-card__body">${esc(s.body)}</p>
        </div>
        <div class="svc-card__media">
          <div class="svc-card__img"><img src="${s.image}" width="636" height="600" alt="${esc(s.alt)}" loading="lazy" decoding="async"></div>
          ${widgets}
        </div>
      </div>
    </article>`;
};

const services = (site: Site) => {
  const st = site.statement;
  return `
<section class="services" id="services" aria-labelledby="statement-title">
  <div class="statement">
    <h2 class="statement__title" id="statement-title">
      <span class="line"><span class="line__in">${esc(st.line1[0])} <span class="chip chip--tint" aria-hidden="true">${icon('trendingUp', 16, 1.4)}</span><span class="chip chip--ink" aria-hidden="true">${icon('monitorPlay', 16, 1.4)}</span> ${esc(st.line1[1])}</span></span>
      <span class="line"><span class="line__in">${esc(st.line2)}</span></span>
    </h2>
    <div class="statement__ctas">
      <button type="button" class="pill pill--ink" data-contact>${esc(st.primary)}</button>
      <button type="button" class="pill pill--silver" data-contact>${esc(st.secondary)}</button>
    </div>
  </div>
  <div class="stack">
    ${site.services.map((_, i) => serviceCard(site, i)).join('')}
    <div class="stack-tail" aria-hidden="true"></div>
  </div>
</section>`;
};

// -------------------------------------------------------------------- intro
const intro = (site: Site) => `
<section class="intro" aria-label="About Purpose Tech">
  <p class="intro__col intro__l">${esc(site.intro.left)}</p>
  <p class="intro__col intro__c"><span class="bullet" aria-hidden="true"></span><span>${site.intro.center.map(esc).join('<br>')}</span></p>
  <p class="intro__col intro__r">${site.intro.right.map(esc).join('<br>')}</p>
</section>`;

// ---------------------------------------------------------------- solutions
const galleryItem = (s: Solution, i: number) => `
  <li class="g-item" id="solution-${s.id}" data-index="${i}" style="--r:${s.ratio};--rm:${Math.max(s.ratio, 1)}">
    <div class="g-item__inner">
      <span class="g-item__label">${esc(s.label)}</span>
      <button type="button" class="g-item__btn" data-solution="${s.id}" aria-label="${esc(s.label)}: view details">
        <span class="g-item__frame"><img src="${s.image}" alt="${esc(s.alt)}" width="${Math.round(400 * s.ratio)}" height="400" loading="lazy" decoding="async"></span>
      </button>
    </div>
  </li>`;

const solutions = (site: Site) => `
<section class="solutions" id="solutions" aria-labelledby="solutions-title">
  <div class="gallery-pin">
    <div class="watermark" aria-hidden="true"><span class="watermark__text">${esc(site.gallery.watermark)}</span></div>
    <h2 class="sr-only" id="solutions-title">${esc(site.gallery.heading)}</h2>
    <ul class="gallery" data-gallery>
      ${site.solutions.map(galleryItem).join('')}
    </ul>
    <div class="gallery-dots" aria-hidden="true">${site.solutions.map((_, i) => `<span class="${i === 0 ? 'is-active' : ''}"></span>`).join('')}</div>
    <div class="gallery-bar">
      <span class="gallery-bar__hint">${esc(site.gallery.scrollHint)}</span>
      <button type="button" class="pill pill--ink gallery-bar__all" data-all-solutions>${esc(site.gallery.allButton)}</button>
      <span class="gallery-bar__circles">
        <button type="button" class="circle circle--outline" data-contact aria-label="Get help choosing a solution">${icon('help', 16, 1.4)}</button>
        <button type="button" class="circle circle--ink" data-contact data-interest="ERP & Management Systems" aria-label="Talk to our team about a solution">${icon('user', 16, 1.4)}</button>
      </span>
    </div>
  </div>
</section>`;

// ------------------------------------------------------------------- footer
const footer = (site: Site) => {
  const c = site.contact;
  const phone = c.phone
    ? `<a href="tel:${c.phone.replace(/[^+\d]/g, '')}">${esc(c.phone)}</a>`
    : `<span class="muted">${esc(c.phonePlaceholder)}</span>`;
  const circle = c.phone
    ? `<a class="footer-band__circle" href="tel:${c.phone.replace(/[^+\d]/g, '')}" aria-label="Call ${esc(c.phone)}">${icon('phone', 26, 1.2)}</a>`
    : `<span class="footer-band__circle" aria-hidden="true">${icon('phone', 26, 1.2)}</span>`;
  return `
<footer class="footer" id="contact">
  <div class="footer-band" data-band>
    <div class="footer-band__group">
      <button type="button" class="footer-band__text" data-contact>${site.footer.cta.map(esc).join('<br>')}</button>
      ${circle}
    </div>
  </div>
  <div class="footer-body">
    <div class="footer-grid">
      <div class="footer-col footer-col--brand">
        ${lockup(site)}
        <p>${esc(site.about)}</p>
        <p class="muted">Est. ${site.founded}</p>
      </div>
      <div class="footer-col">
        <h2 class="footer-h">Services</h2>
        <ul>${site.footer.services.map((s, i) => `<li><a href="#service-${site.services[i].id}">${esc(s)}</a></li>`).join('')}</ul>
      </div>
      <div class="footer-col">
        <h2 class="footer-h">Solutions</h2>
        <ul>${site.solutions.map((s) => `<li><button type="button" class="link-btn" data-solution="${s.id}">${esc(s.label.replace(/ Management System$/, '').replace(/^Mobile Apps for Android & iOS$/, 'Mobile Apps'))}</button></li>`).join('')}</ul>
      </div>
      <div class="footer-col">
        <h2 class="footer-h">Contact</h2>
        <ul class="footer-contact">
          <li>${icon('mail', 15, 1.4)}<a href="mailto:${c.email}">${esc(c.email)}</a></li>
          <li>${icon('mapPin', 15, 1.4)}<span>${esc(c.location)}</span></li>
          <li>${icon('phone', 15, 1.4)}${phone}</li>
        </ul>
        <ul class="socials">${c.socials
          .map((s) => (s.href ? `<li><a href="${s.href}" rel="noopener" target="_blank">${esc(s.label)}</a></li>` : `<li><span class="muted" title="Link coming soon">${esc(s.label)}</span></li>`))
          .join('')}</ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>${esc(site.footer.bottom.copyright)}</span>
      <span>${esc(site.footer.bottom.motto)}</span>
      <span class="footer-legal"><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></span>
    </div>
  </div>
</footer>`;
};

// ------------------------------------------------------------------ dialogs
const dialogs = (site: Site) => {
  const f = site.contactForm;
  return `
<dialog class="sheet contact-sheet" id="contact-dialog" aria-labelledby="contact-title">
  <div class="sheet__inner">
    <button type="button" class="circle circle--outline sheet__close" data-close aria-label="Close contact form">${icon('x', 18, 1.5)}</button>
    <div class="contact-view" data-view="form">
      <h2 class="sheet__title" id="contact-title" tabindex="-1" autofocus>${esc(f.title)}</h2>
      <p class="sheet__intro">${esc(f.intro)}</p>
      <form class="contact-form" novalidate data-endpoint="${site.contact.endpoint}" data-mailto="${site.contact.email}">
        <div class="field-row">
          <label class="field"><span>Name</span><input name="name" autocomplete="name" required maxlength="120"><small class="field__err" aria-live="polite"></small></label>
          <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required maxlength="160"><small class="field__err" aria-live="polite"></small></label>
        </div>
        <div class="field-row">
          <label class="field"><span>Phone <em>(optional)</em></span><input name="phone" type="tel" autocomplete="tel" maxlength="40"><small class="field__err" aria-live="polite"></small></label>
          <label class="field"><span>Company <em>(optional)</em></span><input name="company" autocomplete="organization" maxlength="160"><small class="field__err"></small></label>
        </div>
        <fieldset class="field chips">
          <legend>I’m interested in</legend>
          ${f.interests.map((t) => `<label class="chip-opt"><input type="checkbox" name="interest" value="${esc(t)}"><span>${esc(t)}</span></label>`).join('')}
        </fieldset>
        <label class="field"><span>Message</span><textarea name="message" rows="4" required maxlength="4000"></textarea><small class="field__err" aria-live="polite"></small></label>
        <label class="hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label>
        <div class="form-actions">
          <button type="submit" class="pill pill--ink pill--lg"><span class="btn-label">Send message</span><span class="spinner" aria-hidden="true"></span></button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </div>
      </form>
    </div>
    <div class="contact-view contact-success" data-view="success" hidden>
      <span class="success-icon">${icon('check', 28, 1.6)}</span>
      <h2 class="sheet__title" tabindex="-1">Message sent</h2>
      <p class="sheet__intro">${esc(f.success)}</p>
      <button type="button" class="pill pill--silver" data-close>Close</button>
    </div>
  </div>
</dialog>

<dialog class="sheet solution-sheet" id="solution-dialog" aria-labelledby="solution-title">
  <div class="sheet__inner">
    <button type="button" class="circle circle--outline sheet__close" data-close aria-label="Close">${icon('x', 18, 1.5)}</button>
    <div class="solution-sheet__img"><img src="" alt="" width="640" height="400" data-sol-img></div>
    <h2 class="sheet__title" id="solution-title" data-sol-title tabindex="-1" autofocus></h2>
    <p class="sheet__intro" data-sol-desc></p>
    <ul class="feature-chips" data-sol-features></ul>
    <button type="button" class="pill pill--ink pill--lg" data-sol-demo>${esc(site.gallery.demoButton)}</button>
  </div>
</dialog>

<dialog class="sheet sheet--full all-sheet" id="all-dialog" aria-labelledby="all-title">
  <div class="sheet__inner">
    <div class="all-sheet__head">
      <h2 class="sheet__title" id="all-title" tabindex="-1" autofocus>${esc(site.gallery.allButton)}</h2>
      <button type="button" class="circle circle--outline" data-close aria-label="Close all solutions">${icon('x', 18, 1.5)}</button>
    </div>
    <ul class="all-grid">
      ${site.solutions
        .map(
          (s) => `<li><button type="button" class="all-card" data-solution="${s.id}">
            <span class="all-card__img"><img src="${s.image}" alt="" width="400" height="300" loading="lazy" decoding="async"></span>
            <span class="all-card__label">${esc(s.label)}</span>
            <span class="all-card__desc">${esc(s.description)}</span></button></li>`,
        )
        .join('')}
    </ul>
  </div>
</dialog>

<dialog class="sheet sheet--full menu-sheet" id="mobile-menu" aria-label="Menu">
  <div class="sheet__inner">
    <div class="all-sheet__head">
      <a class="brand brand--static" href="#top" data-menu-link>${shield(30, 'brand__mark')}<span class="brand__text">${esc(site.shortName)}</span></a>
      <button type="button" class="circle circle--outline" data-close aria-label="Close menu">${icon('x', 18, 1.5)}</button>
    </div>
    <nav aria-label="Mobile">
      <ul class="menu-links">
        ${[...site.nav, { label: 'Contact', href: '#contact' }]
          .map((n) => `<li><a href="${n.href}" data-menu-link><span class="line"><span class="line__in">${esc(n.label)}</span></span></a></li>`)
          .join('')}
      </ul>
    </nav>
    <button type="button" class="pill pill--ink pill--lg" data-contact>Contact Us</button>
  </div>
</dialog>`;
};

export function renderBody(site: Site): string {
  return `
<a class="skip-link" href="#main">Skip to content</a>
${preloader(site)}
${header(site)}
<main id="main">
${hero(site)}
${services(site)}
${intro(site)}
${solutions(site)}
</main>
${footer(site)}
${dialogs(site)}`;
}

export function renderHead(site: Site): string {
  const og = `${site.url}/og-image.png`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: site.url,
    logo: `${site.url}/icon-512.png`,
    foundingDate: String(site.founded),
    email: site.contact.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
    description: site.description,
    sameAs: site.contact.socials.filter((s) => s.href).map((s) => s.href),
  };
  return `<title>${esc(site.title)}</title>
<meta name="description" content="${esc(site.description)}">
<link rel="canonical" href="${site.url}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(site.title)}">
<meta property="og:description" content="${esc(site.description)}">
<meta property="og:url" content="${site.url}/">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(site.name)} logo: a silver shield with a sapphire P">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(site.title)}">
<meta name="twitter:description" content="${esc(site.description)}">
<meta name="twitter:image" content="${og}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
}

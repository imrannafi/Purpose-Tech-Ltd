import { gsap, $, $$, reduced, lockScroll } from './core';
import { goTo } from './chrome';
import { site } from '../content/site';

let openCount = 0;

function open(d: HTMLDialogElement) {
  if (d.open) return;
  // Only one sheet at a time (e.g. "Request a demo" from a solution sheet).
  $$<HTMLDialogElement>('dialog[open]').forEach((o) => o.close());
  d.showModal();
  if (openCount++ === 0) lockScroll(true);
  d.scrollTop = 0;
}

/** Plays the sheet's exit animation, then closes it (instant for reduced motion). */
export function closeSheet(d: HTMLDialogElement) {
  if (!d.open || d.classList.contains('is-closing')) return;
  if (reduced) { d.close(); return; }
  d.classList.add('is-closing');
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    d.classList.remove('is-closing');
    d.close();
  };
  d.addEventListener('animationend', (e) => { if (e.target === d) finish(); }, { once: true });
  window.setTimeout(finish, 500); // safety net if the animation event never fires
}

function wire(d: HTMLDialogElement) {
  d.addEventListener('close', () => { if (--openCount <= 0) { openCount = 0; lockScroll(false); } });
  // Escape: animate out instead of the browser's instant close.
  d.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(d); });
  // Click on the backdrop (the dialog box itself, outside .sheet__inner) closes.
  d.addEventListener('click', (e) => { if (e.target === d) closeSheet(d); });
  $$('[data-close]', d).forEach((b) => b.addEventListener('click', () => closeSheet(d)));
}

export function initDialogs() {
  const contact = $<HTMLDialogElement>('#contact-dialog');
  const solution = $<HTMLDialogElement>('#solution-dialog');
  const all = $<HTMLDialogElement>('#all-dialog');
  const menu = $<HTMLDialogElement>('#mobile-menu');
  [contact, solution, all, menu].forEach(wire);

  // ----- openers (event delegation) ------------------------------------
  document.addEventListener('click', (e) => {
    const t = e.target as Element;
    const c = t.closest<HTMLElement>('[data-contact]');
    if (c) { e.preventDefault(); openContact(c.dataset.interest); return; }
    const s = t.closest<HTMLElement>('[data-solution]');
    if (s) { e.preventDefault(); openSolution(s.dataset.solution!); return; }
    if (t.closest('[data-all-solutions]')) { open(all); return; }
    if (t.closest('[data-menu]')) { openMenu(); return; }
    // The whole footer band is a contact target (except a tel: link inside it).
    const band = t.closest('[data-band]');
    if (band && !t.closest('a[href^="tel:"]')) openContact();
  });

  // ----- solution sheet ---------------------------------------------------
  let currentSolution = '';
  const openSolution = (id: string) => {
    const s = site.solutions.find((x) => x.id === id);
    if (!s) return;
    currentSolution = id;
    const img = $<HTMLImageElement>('[data-sol-img]', solution);
    img.src = s.image;
    img.alt = s.alt;
    $('[data-sol-title]', solution).textContent = s.label;
    $('[data-sol-desc]', solution).textContent = s.description;
    $('[data-sol-features]', solution).innerHTML = s.features.map((f) => `<li>${f}</li>`).join('');
    open(solution);
  };
  $('[data-sol-demo]', solution).addEventListener('click', () => {
    const s = site.solutions.find((x) => x.id === currentSolution);
    const interest = s?.service === 'mobile' ? 'Mobile App' : s?.service === 'custom' ? 'Custom Software' : 'ERP & Management Systems';
    openContact(interest, s ? `I'd like a demo of the ${s.label}.` : '');
  });

  // ----- mobile menu ---------------------------------------------------------
  const openMenu = () => {
    open(menu);
    if (!reduced) gsap.fromTo($$('.menu-links .line__in', menu), { yPercent: 108 }, { yPercent: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out', delay: 0.1 });
  };
  $$<HTMLAnchorElement>('[data-menu-link]', menu).forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      menu.close();
      goTo(a.getAttribute('href')!);
    }),
  );

  // ----- contact form ----------------------------------------------------
  const form = $<HTMLFormElement>('.contact-form', contact);
  const formView = $('[data-view="form"]', contact);
  const successView = $('[data-view="success"]', contact);
  const status = $('.form-status', form);

  function openContact(interest?: string, message = '') {
    formView.hidden = false;
    successView.hidden = true;
    status.textContent = '';
    status.classList.remove('is-error');
    if (interest) {
      $$<HTMLInputElement>('input[name="interest"]', form).forEach((i) => (i.checked = i.value === interest));
    }
    const msg = form.elements.namedItem('message') as HTMLTextAreaElement;
    if (message && !msg.value) msg.value = message;
    open(contact);
  }

  const rules: Record<string, (v: string) => string> = {
    name: (v) => (v.trim().length < 2 ? 'Please tell us your name.' : ''),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
    phone: (v) => (!v.trim() || /^[+()\d\s-]{6,}$/.test(v.trim()) ? '' : 'Please use digits, spaces, + or - only.'),
    message: (v) => (v.trim().length < 10 ? 'A short message helps us prepare (10+ characters).' : ''),
  };
  const validate = (field: HTMLInputElement | HTMLTextAreaElement) => {
    const rule = rules[field.name];
    if (!rule) return true;
    const err = rule(field.value);
    field.setAttribute('aria-invalid', String(!!err));
    const slot = field.parentElement!.querySelector('.field__err');
    if (slot) {
      slot.textContent = err;
      if (!slot.id) slot.id = `err-${field.name}`;
      err ? field.setAttribute('aria-describedby', slot.id) : field.removeAttribute('aria-describedby');
    }
    return !err;
  };
  $$<HTMLInputElement>('input, textarea', form).forEach((f) => {
    f.addEventListener('blur', () => { if (f.value) validate(f); });
    f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') validate(f); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = $$<HTMLInputElement>('input[name]:not([name="interest"]):not([name="website"]), textarea', form);
    const ok = fields.map(validate).every(Boolean);
    if (!ok) {
      fields.find((f) => f.getAttribute('aria-invalid') === 'true')?.focus();
      return;
    }
    const data = new FormData(form);
    if (String(data.get('website') || '')) { showSuccess(); return; } // honeypot: silently accept
    const payload = {
      name: String(data.get('name')), email: String(data.get('email')), phone: String(data.get('phone') || ''),
      company: String(data.get('company') || ''), interests: data.getAll('interest').map(String), message: String(data.get('message')),
    };
    form.classList.add('is-submitting');
    status.classList.remove('is-error');
    status.textContent = 'Sending…';
    try {
      const res = await fetch(form.dataset.endpoint!, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      showSuccess();
    } catch {
      // Fallback: hand the message to the visitor's email app.
      const body = `${payload.message}\n\n— ${payload.name}\n${payload.email}${payload.phone ? '\n' + payload.phone : ''}${payload.company ? '\n' + payload.company : ''}${payload.interests.length ? '\nInterested in: ' + payload.interests.join(', ') : ''}`;
      const href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent('Website enquiry from ' + payload.name)}&body=${encodeURIComponent(body)}`;
      status.classList.add('is-error');
      status.innerHTML = `We couldn’t send that from here. <a href="${href}" style="text-decoration:underline">Open it in your email app</a> instead.`;
      window.location.href = href;
    } finally {
      form.classList.remove('is-submitting');
    }
  });

  function showSuccess() {
    formView.hidden = true;
    successView.hidden = false;
    status.textContent = '';
    $<HTMLElement>('.sheet__title', successView).focus();
  }
}

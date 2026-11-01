/**
 * Site-wide behaviour: reveals, header state, mobile drawer, and pausing of decorative loops off screen.
 */
import { initAtmosphere } from './atmosphere';

function reveals() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal], [data-lines], [data-inview]');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        el.classList.add('is-in');
        io.unobserve(el);
        // [data-reveal] owns `transition`: hand it back to the element once the reveal is done
        if (el.hasAttribute('data-reveal')) {
          setTimeout(
            () => el.removeAttribute('data-reveal'),
            1400 + Number(el.style.getPropertyValue('--d') || 0) * 90,
          );
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));
}

function header() {
  const h = document.querySelector<HTMLElement>('[data-header]');
  if (!h) return;
  let last = scrollY;
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY;
    h.classList.toggle('is-scrolled', y > 24);
    // hide when scrolling down past the hero, show again on the way up
    const open = document.documentElement.classList.contains('menu-open');
    h.classList.toggle('is-hidden', !open && y > 520 && y > last + 4);
    if (y < last - 4 || y < 520) h.classList.remove('is-hidden');
    last = y;
  };
  addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

function drawer() {
  const btn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const panel = document.querySelector<HTMLElement>('[data-drawer]');
  if (!btn || !panel) return;
  const root = document.documentElement;
  const set = (open: boolean) => {
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    panel.toggleAttribute('inert', !open);
    if (open) panel.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  };
  panel.setAttribute('inert', '');
  btn.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) {
      set(false);
      btn.focus();
    }
  });
  matchMedia('(min-width: 1121px)').addEventListener('change', (m) => m.matches && set(false));
}

/** Decorative CSS loops inside [data-loop] pause while off screen (saves battery on long pages). */
function loops() {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) (e.target as HTMLElement).classList.toggle('is-paused', !e.isIntersecting);
  });
  document.querySelectorAll('[data-loop]').forEach((el) => io.observe(el));
}

reveals();
header();
drawer();
loops();
initAtmosphere();

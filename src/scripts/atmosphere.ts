/**
 * The moving parts of the atmosphere (components/Atmosphere.astro):
 *  - drift parallax: one CSS variable (--sy) on the drift layer, read by each motif with its own depth;
 *  - the thread: a smooth line through the page margins that swoops across in the gaps between sections.
 *    It is rebuilt whenever the page height changes and drawn up to ~60 % of the viewport as you scroll.
 * Reduced motion: no parallax, the thread is shown fully drawn.
 */
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

type Pt = [number, number];

/** Catmull-Rom through the points, as cubic Bézier segments (tension 0.5 = centripetal-ish, soft). */
function spline(pts: Pt[]): string {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const k = 1 / 6;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export function initAtmosphere() {
  const page = document.querySelector<HTMLElement>('[data-page]');
  const drift = document.querySelector<HTMLElement>('[data-drift]');
  const svg = document.querySelector<SVGSVGElement>('[data-thread]');
  if (!page || !svg) return;
  const line = svg.querySelector<SVGPathElement>('.zz-thread__line')!;
  const ghost = svg.querySelector<SVGPathElement>('.zz-thread__ghost')!;
  const tip = svg.querySelector<SVGGElement>('.zz-thread__tip')!;

  let total = 0;
  let ys: number[] = []; // y of the path every STEP px of length
  const STEP = 6;

  function build() {
    const W = page!.clientWidth;
    const pageTop = page!.getBoundingClientRect().top + scrollY;
    const sections = [...page!.querySelectorAll<HTMLElement>('[data-section]')];
    if (!sections.length) return;
    const inset = Math.max(10, Math.min(W * 0.034, 84));
    const sideX = (s: number) => (s === 0 ? inset : W - inset);
    const pts: Pt[] = [];
    sections.forEach((sec, i) => {
      const r = sec.getBoundingClientRect();
      const top = r.top + scrollY - pageTop;
      const bottom = top + r.height;
      const s = i % 2 === 0 ? 1 : 0; // the hero runs down the right side, then alternate
      const x = sideX(s);
      const y0 = i === 0 ? top + Math.min(160, r.height * 0.18) : top + 70;
      const y1 = bottom - 70;
      // a gentle wave along the margin
      const n = Math.max(1, Math.round((y1 - y0) / 380));
      for (let k = 0; k <= n; k++) {
        const wave = k === 0 || k === n ? 0 : (k % 2 ? 1 : -1) * Math.min(14, inset * 0.35);
        pts.push([x + wave * (s === 0 ? 1 : -1), y0 + ((y1 - y0) * k) / n]);
      }
      // the swoop across the gap to the next section
      const next = sections[i + 1];
      if (next) {
        const nTop = next.getBoundingClientRect().top + scrollY - pageTop + 70;
        const mid = (y1 + nTop) / 2;
        pts.push([W * (s === 1 ? 0.62 : 0.38), mid - (nTop - y1) * 0.08]);
        pts.push([W * (s === 1 ? 0.38 : 0.62), mid + (nTop - y1) * 0.08]);
      }
    });
    const d = spline(pts);
    svg!.setAttribute('viewBox', `0 0 ${W} ${page!.scrollHeight}`);
    line.setAttribute('d', d);
    ghost.setAttribute('d', d);
    total = line.getTotalLength();
    ys = [];
    for (let l = 0; l <= total; l += STEP) ys.push(line.getPointAtLength(l).y);
    line.style.strokeDasharray = `${total}`;
    svg!.classList.add('is-ready');
    draw();
  }

  function lengthAt(y: number) {
    // first sample at or below y (ys is nearly monotonic: binary search on the running maximum is enough)
    let lo = 0;
    let hi = ys.length - 1;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (ys[m] < y) lo = m + 1;
      else hi = m;
    }
    return Math.min(total, lo * STEP);
  }

  function draw() {
    if (!total) return;
    const pageTop = page!.getBoundingClientRect().top + scrollY;
    const len = reduce.matches ? total : lengthAt(scrollY + innerHeight * 0.6 - pageTop);
    line.style.strokeDashoffset = `${total - len}`;
    const p = line.getPointAtLength(len);
    tip.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (drift && !reduce.matches) drift.style.setProperty('--sy', String(Math.round(scrollY)));
      draw();
    });
  }

  // decorative motifs must never sit on a photo frame's line: hide any whose box (plus its sway and
  // parallax range) touches a frame
  const frames = () => [...document.querySelectorAll<HTMLElement>('.zz-hero__frame, .zz-photo')];
  function clearFrames() {
    if (!drift) return;
    const sy = scrollY;
    const boxes = frames().map((f) => {
      const r = f.getBoundingClientRect();
      // the scroll position at which this frame sits mid-screen: where motifs will have drifted by then
      const at = Math.max(0, r.top + sy + r.height / 2 - innerHeight / 2);
      return { l: r.left - 40, r: r.right + 40, t: r.top + sy - 40, b: r.bottom + sy + 40, at };
    });
    drift.querySelectorAll<HTMLElement>('.zz-float').forEach((m) => {
      m.classList.remove('is-clear');
      const r = m.getBoundingClientRect();
      const depth = Number(m.style.getPropertyValue('--depth')) || 0;
      const base = r.top + sy - (reduce.matches ? 0 : sy * depth); // page position without parallax
      const hit = boxes.some((f) => {
        const top = base + (reduce.matches ? 0 : f.at * depth);
        return r.left < f.r && r.right > f.l && top < f.b && top + r.height > f.t;
      });
      m.classList.toggle('is-clear', hit);
    });
  }

  let t: number | undefined;
  const rebuild = () => {
    clearTimeout(t);
    t = window.setTimeout(() => {
      build();
      clearFrames();
    }, 120);
  };
  new ResizeObserver(rebuild).observe(page);
  addEventListener('scroll', onScroll, { passive: true });
  document.fonts?.ready.then(() => {
    build();
    clearFrames();
  });
  build();
  clearFrames();
  onScroll();
}

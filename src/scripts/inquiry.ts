/**
 * The questionnaire in the browser (components/home/09-Start.astro). One question per step; steps slide
 * in the direction of travel while the card's height eases to the new step, so nothing below jumps.
 * Single-choice answers advance on their own after a short beat. Answers post as JSON to /api/inquiry.
 */
interface Opt {
  id: string;
  label: string;
}
interface Q {
  id: string;
  kind: 'one' | 'many' | 'text' | 'scale';
  optional: boolean;
  title: string;
  hint: string;
  placeholder: string;
  options: Opt[];
}
interface Data {
  lang: 'cs' | 'en';
  t: Record<string, string> & { nextSteps: string[] };
  mail: string;
  situations: { id: string; title: string; questions: Q[] }[];
  tail: Q[];
  paceTier: Record<string, string>;
  clearance: string[];
  tiers: { id: string; title: string; meta: string; month: string }[];
}
type Answer = string | string[] | number;

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const SEED =
  '<svg viewBox="22 92 136 144"><path d="M 78 102 C 46 116, 32 168, 60 204 C 88 232, 130 226, 138 200 C 148 168, 132 130, 108 110 C 98 104, 88 100, 78 102 Z"/></svg>';
const ARROW =
  '<svg class="zz-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>';

export function initInquiry() {
  const root = document.querySelector<HTMLElement>('[data-inq]');
  if (!root) return;
  const D: Data = JSON.parse(root.querySelector('[data-inq-data]')!.textContent!);
  const t = D.t;
  const stage = root.querySelector<HTMLElement>('[data-inq-stage]')!;
  const pickStep = root.querySelector<HTMLElement>('[data-inq-pick]')!;
  const nav = root.querySelector<HTMLElement>('[data-inq-nav]')!;
  const btnBack = root.querySelector<HTMLButtonElement>('[data-inq-back]')!;
  const btnNext = root.querySelector<HTMLButtonElement>('[data-inq-next]')!;
  const btnSkip = root.querySelector<HTMLButtonElement>('[data-inq-skip]')!;
  const btnChange = root.querySelector<HTMLButtonElement>('[data-inq-change]')!;
  const count = root.querySelector<HTMLElement>('[data-inq-count]')!;
  const bar = root.querySelector<HTMLElement>('[data-inq-bar]')!;
  const status = root.querySelector<HTMLElement>('[data-inq-status]')!;
  const petals = root.querySelector<HTMLElement>('[data-inq-petals]')!;
  const errorText = document.querySelector('[data-inq-error-text]')?.textContent ?? t.error;

  let sit = '';
  let flow: Q[] = [];
  let index = -1; // -1 = pick, 0..n-1 = questions, n = contact, n+1 = done
  const answers: Record<string, Answer> = {};
  const contact = { name: '', email: '', phone: '', instagram: '', adult: false, consent: false };
  let current: HTMLElement = pickStep;
  let advanceTimer: number | undefined;

  const total = () => flow.length + 2; // pick + questions + contact

  function chrome() {
    const done = index > flow.length;
    nav.hidden = index < 0 || done;
    btnChange.hidden = index < 0 || done;
    if (sit) btnChange.textContent = D.situations.find((s) => s.id === sit)!.title;
    count.textContent = done
      ? ''
      : sit
        ? fill(t.step, { n: index + 2, total: total() })
        : fill(t.step, { n: 1, total: '…' });
    bar.style.transform = `scaleX(${done ? 1 : Math.max(0.04, (index + 1) / total())})`;
    const q = flow[index];
    btnSkip.hidden = !q?.optional;
    const isContact = index === flow.length;
    btnNext.innerHTML = `${esc(isContact ? t.submit : t.next)} ${ARROW}`;
    status.textContent = '';
  }

  /** Swap the visible step: the old one slides out, the new one in, the height eases between them. */
  function show(next: HTMLElement, dir: 1 | -1) {
    const from = stage.offsetHeight;
    const old = current;
    current = next;
    if (old !== next) {
      old.classList.add('is-leaving');
      if (old !== pickStep) stage.appendChild(next);
      else stage.appendChild(next);
      next.hidden = false;
    }
    const to = next.offsetHeight;
    if (!reduce.matches && old !== next) {
      const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
      stage.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 560, easing: ease });
      old.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: `translateX(${-36 * dir}px)` },
        ],
        { duration: 300, easing: 'ease-in', fill: 'forwards' },
      ).onfinish = () => retire(old);
      next.animate(
        [
          { opacity: 0, transform: `translateX(${36 * dir}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 560, delay: 120, easing: ease, fill: 'backwards' },
      );
    } else if (old !== next) retire(old);
    const title = next.querySelector<HTMLElement>('.zz-q__title');
    title?.focus({ preventScroll: true });
    chrome();
  }
  function retire(el: HTMLElement) {
    el.classList.remove('is-leaving');
    el.getAnimations().forEach((a) => a.cancel());
    if (el === pickStep) el.hidden = true;
    else el.remove();
  }

  function render(i: number): HTMLElement {
    const el = document.createElement('fieldset');
    el.className = 'zz-q__step';
    if (i === flow.length) return renderContact(el);
    const q = flow[i];
    const name = `q-${q.id}`;
    const a = answers[q.id];
    let body = '';
    if (q.kind === 'one' || q.kind === 'many') {
      const type = q.kind === 'one' ? 'radio' : 'checkbox';
      body = `<div class="zz-q__opts zz-q__opts--${q.kind}">${q.options
        .map((o) => {
          const on = q.kind === 'one' ? a === o.id : Array.isArray(a) && a.includes(o.id);
          return `<label class="zz-q__opt"><input type="${type}" name="${name}" value="${o.id}"${on ? ' checked' : ''}><span class="zz-q__mark">${SEED}</span><span>${esc(o.label)}</span></label>`;
        })
        .join('')}</div>${q.kind === 'many' ? `<p class="zz-q__hint">${esc(t.many)}</p>` : ''}`;
    } else if (q.kind === 'scale') {
      body = `<div class="zz-q__scale">${Array.from(
        { length: 11 },
        (_, v) =>
          `<label class="zz-q__dot" style="--v:${v}"><input type="radio" name="${name}" value="${v}"${a === v ? ' checked' : ''} aria-label="${v}">${v}</label>`,
      ).join(
        '',
      )}</div><div class="zz-q__scale-ends"><span>0 · ${esc(t.scaleMin)}</span><span>10 · ${esc(t.scaleMax)}</span></div>`;
    } else {
      body = `<textarea class="zz-input" name="${name}" maxlength="1500" placeholder="${esc(q.placeholder)}" aria-labelledby="${name}-t">${esc(typeof a === 'string' ? a : '')}</textarea>`;
    }
    el.innerHTML = `<legend class="zz-q__title" id="${name}-t" tabindex="-1">${esc(q.title)}${
      q.optional ? ` <span class="zz-tag">${esc(t.optional)}</span>` : ''
    }</legend>${q.hint ? `<p class="zz-q__hint">${esc(q.hint)}</p>` : ''}<div class="zz-q__body">${body}</div>`;

    el.addEventListener('change', () => {
      read(q, el);
      status.textContent = '';
      if (q.kind === 'one' || q.kind === 'scale') {
        clearTimeout(advanceTimer);
        advanceTimer = window.setTimeout(() => go(1), 380);
      }
    });
    el.addEventListener('input', () => q.kind === 'text' && read(q, el));
    return el;
  }

  function read(q: Q, el: HTMLElement) {
    const name = `q-${q.id}`;
    if (q.kind === 'one') {
      const v = el.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;
      if (v) answers[q.id] = v;
    } else if (q.kind === 'scale') {
      const v = el.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;
      if (v != null) answers[q.id] = Number(v);
    } else if (q.kind === 'many') {
      answers[q.id] = [...el.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map((x) => x.value);
    } else {
      answers[q.id] = el.querySelector<HTMLTextAreaElement>('textarea')!.value.trim();
    }
  }

  const channel = () => String(answers.channel ?? '');
  const needPhone = () => channel() === 'whatsapp' || channel() === 'phone';

  function renderContact(el: HTMLElement) {
    const f = (id: string, label: string, type: string, extra = '', hint = '') =>
      `<div class="zz-field${id === 'name' ? '' : ''}"><label for="zz-c-${id}">${esc(label)}</label><input class="zz-input" id="zz-c-${id}" name="${id}" type="${type}" ${extra} value="${esc(String((contact as Record<string, unknown>)[id] ?? ''))}">${hint ? `<span class="zz-field__hint">${esc(hint)}</span>` : ''}</div>`;
    el.innerHTML = `<legend class="zz-q__title" tabindex="-1">${esc(t.contactTitle)}</legend><p class="zz-q__hint">${esc(t.contactHint)}</p>
      <div class="zz-q__body"><div class="zz-hp" aria-hidden="true"><label for="zz-c-web">Website</label><input id="zz-c-web" name="website_hp" tabindex="-1" autocomplete="off"></div>
      <div class="zz-q__grid">
        ${f('name', t.name, 'text', 'autocomplete="given-name" maxlength="120" required')}
        ${f('email', t.email, 'email', 'autocomplete="email" maxlength="200" required inputmode="email"')}
        <div class="zz-field--wide">${f('phone', t.phone, 'tel', `autocomplete="tel" maxlength="40" inputmode="tel"${needPhone() ? ' required' : ''}`, channel() === 'whatsapp' ? t.phoneHintWhatsapp : channel() === 'phone' ? t.phoneHintPhone : t.phoneHint)}</div>
        ${channel() === 'instagram' ? `<div class="zz-field--wide">${f('instagram', t.instagram, 'text', 'autocomplete="off" maxlength="60" required placeholder="@"', t.instagramHint)}</div>` : ''}
      </div>
      <label class="zz-q__consent"><input type="checkbox" name="adult"${contact.adult ? ' checked' : ''}><span>${esc(t.adult)}</span></label>
      <label class="zz-q__consent"><input type="checkbox" name="consent"${contact.consent ? ' checked' : ''}><span>${esc(t.consent)}</span></label></div>`;
    el.addEventListener('input', () => {
      contact.name = el.querySelector<HTMLInputElement>('[name=name]')!.value.trim();
      contact.email = el.querySelector<HTMLInputElement>('[name=email]')!.value.trim();
      contact.phone = el.querySelector<HTMLInputElement>('[name=phone]')!.value.trim();
      contact.instagram = el.querySelector<HTMLInputElement>('[name=instagram]')?.value.trim() ?? '';
      contact.adult = el.querySelector<HTMLInputElement>('[name=adult]')!.checked;
      contact.consent = el.querySelector<HTMLInputElement>('[name=consent]')!.checked;
      el.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') {
        e.preventDefault();
        go(1);
      }
    });
    return el;
  }

  function valid(): boolean {
    if (index === flow.length) {
      const bad = (sel: string, msg: string) => {
        const input = current.querySelector<HTMLInputElement>(sel)!;
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        status.textContent = msg;
        return false;
      };
      if (contact.name.length < 1) return bad('[name=name]', t.invalidName);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact.email)) return bad('[name=email]', t.invalidEmail);
      if (needPhone() && !contact.phone) return bad('[name=phone]', t.phoneRequired);
      if (contact.phone && !/^\+?[\d\s()./-]{9,20}$/.test(contact.phone)) return bad('[name=phone]', t.invalidPhone);
      if (channel() === 'instagram' && contact.instagram.replace('@', '').length < 2)
        return bad('[name=instagram]', t.invalidInstagram);
      if (!contact.adult) {
        status.textContent = t.adultRequired;
        current.querySelector<HTMLInputElement>('[name=adult]')!.focus();
        return false;
      }
      if (!contact.consent) {
        status.textContent = t.consentRequired;
        current.querySelector<HTMLInputElement>('[name=consent]')!.focus();
        return false;
      }
      return true;
    }
    const q = flow[index];
    if (!q || q.optional) return true;
    const a = answers[q.id];
    const ok = q.kind === 'text' ? typeof a === 'string' && a.length >= 2 : Array.isArray(a) ? a.length > 0 : a != null;
    if (!ok) status.textContent = t.required;
    return ok;
  }

  function go(dir: 1 | -1) {
    clearTimeout(advanceTimer);
    if (dir === 1 && !valid()) return;
    if (dir === 1 && index === flow.length) return submit();
    if (dir === -1 && index === 0) return toPick();
    index += dir;
    show(render(index), dir);
  }

  function start(id: string, scroll = false) {
    const s = D.situations.find((x) => x.id === id);
    if (!s) return;
    if (sit !== id) {
      sit = id;
      flow = [...s.questions, ...D.tail.filter((q) => !q.skipFor.includes(s.id))];
      for (const k of Object.keys(answers)) delete answers[k];
    }
    index = 0;
    show(render(0), 1);
    if (scroll) root!.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
  }

  function toPick() {
    index = -1;
    pickStep.hidden = false;
    if (current !== pickStep) stage.appendChild(pickStep);
    show(pickStep, -1);
  }

  async function submit() {
    btnNext.disabled = true;
    btnBack.disabled = true;
    btnNext.textContent = t.sending;
    const hp = current.querySelector<HTMLInputElement>('[name=website_hp]')?.value ?? '';
    try {
      const res = await fetch('/api/inquiry/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang: D.lang, situation: sit, answers, ...contact, website_hp: hp }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.ok) throw new Error(body.message || 'failed');
      index = flow.length + 1;
      show(renderDone(), 1);
      celebrate();
    } catch {
      status.textContent = errorText;
      chrome();
    } finally {
      btnNext.disabled = false;
      btnBack.disabled = false;
      if (index <= flow.length) chrome();
    }
  }

  function label(q: Q, a: Answer): string {
    if (Array.isArray(a)) return a.map((id) => q.options.find((o) => o.id === id)?.label ?? id).join(', ');
    if (typeof a === 'number') return `${a} / 10`;
    return q.options.find((o) => o.id === a)?.label ?? a;
  }

  function renderDone(): HTMLElement {
    const el = document.createElement('div');
    el.className = 'zz-q__step zz-q__done';
    const s = D.situations.find((x) => x.id === sit)!;
    const rows = flow
      .filter(
        (q) =>
          q.id !== 'note' &&
          answers[q.id] != null &&
          answers[q.id] !== '' &&
          !(Array.isArray(answers[q.id]) && !(answers[q.id] as string[]).length),
      )
      .map(
        (q, k) => `<li style="--k:${k}"><span>${esc(q.title)}</span><span>${esc(label(q, answers[q.id]))}</span></li>`,
      )
      .join('');
    const tier = D.tiers.find((x) => x.id === D.paceTier[String(answers.pace)]);
    const suggest = tier
      ? `<div class="zz-q__suggest"><div><small>${esc(t.suggest)}</small><strong>${esc(tier.title)}</strong><span>${esc(tier.meta)}</span></div><span class="zz-q__suggest-price">${esc(tier.month)}</span></div>`
      : `<div class="zz-q__suggest"><div><small>${esc(t.suggest)}</small><span>${esc(t.suggestUnsure)}</span></div></div>`;
    const needsDoctor = D.clearance.some((id) => ['not-yet', 'unsure'].includes(String(answers[id])));
    const note = needsDoctor
      ? `<p class="zz-q__note"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 6v5M10 13.6v.4" stroke-linecap="round"/></svg><span>${esc(t.doctorNote)}</span></p>`
      : '';
    el.innerHTML = `<h3 class="zz-q__done-title zz-q__title" tabindex="-1">${esc(contact.name ? fill(t.doneTitle, { name: contact.name }) : t.doneTitleAnon)}</h3>
      <p class="zz-q__hint">${esc(t.doneLead)}</p>
      <div class="zz-q__card"><div class="zz-q__card-label">${esc(t.cardLabel)}</div><p class="zz-q__card-sit">${esc(s.title)}</p><ul class="zz-q__rows">${rows}</ul></div>
      ${suggest}${note}
      <div class="zz-q__next"><h4>${esc(t.nextTitle)}</h4><ol>${t.nextSteps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      <button type="button" class="zz-btn zz-btn--ghost zz-btn--sm zz-q__restart">${esc(t.restart)}</button>`;
    el.querySelector('.zz-q__restart')!.addEventListener('click', () => {
      sit = '';
      flow = [];
      for (const k of Object.keys(answers)) delete answers[k];
      Object.assign(contact, { name: '', email: '', phone: '', instagram: '', adult: false, consent: false });
      toPick();
    });
    return el;
  }

  function celebrate() {
    if (reduce.matches) return;
    petals.innerHTML = Array.from({ length: 14 }, (_, i) => {
      const r = (n: number) => (((Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
      return `<i style="--x:${(r(1) * 100).toFixed(0)}%;--s:${8 + r(2) * 14}px;--dur:${2.6 + r(3) * 2}s;--delay:${(r(4) * 0.8).toFixed(2)}s;--dx:${((r(5) - 0.5) * 160).toFixed(0)}px;--r:${(r(6) * 360).toFixed(0)}deg"></i>`;
    }).join('');
    setTimeout(() => (petals.innerHTML = ''), 6000);
  }

  // wiring
  root
    .querySelectorAll<HTMLButtonElement>('[data-inq-sit]')
    .forEach((b) => b.addEventListener('click', () => start(b.dataset.inqSit!)));
  btnNext.addEventListener('click', () => go(1));
  btnBack.addEventListener('click', () => go(-1));
  btnSkip.addEventListener('click', () => {
    delete answers[flow[index].id];
    index += 1;
    show(render(index), 1);
  });
  btnChange.addEventListener('click', toPick);
  // cards elsewhere on the page open the questionnaire with their situation picked
  document.querySelectorAll<HTMLAnchorElement>('[data-start]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      start(a.dataset.start!, true);
    }),
  );
  chrome();
}

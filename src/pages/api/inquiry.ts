/**
 * The questionnaire endpoint (the only server route; every page is static). Pattern from Alture's Astro
 * sites: no CAPTCHA, honeypot + in-memory rate limit + strict validation against data/inquiry.ts, and the
 * answers are stored BEFORE any mail is attempted, so a failed mail never loses an inquiry.
 *
 * Health data (GDPR art. 9): the visitor gives explicit consent in the form; the server refuses without it.
 * IP and user agent are not stored. Stored files older than RETENTION_DAYS are deleted automatically.
 *
 * Environment (names in .env.example, never commit values):
 *   SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS   Gmail: smtp.gmail.com, 465, the address, an app password.
 *                    SMTP_HOST not set = "SMTP-less mode": answers are stored, no mail is sent.
 *   MAIL_FROM, MAIL_FROM_NAME, MAIL_TO              MAIL_TO default zuzana.vlastnikova@gmail.com
 *   SUBMISSIONS_DIR  default ./data/submissions (outside the public folder, git-ignored)
 *   RETENTION_DAYS   default 90
 */
import type { APIRoute } from 'astro';
import { mkdir, appendFile, readdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { SITUATIONS, TAIL, PACE_TIER, flowOf, type Question } from '../../data/inquiry';
import home from '../../i18n/home.json';

export const prerender = false;

type Lang = 'cs' | 'en';
const env = (k: string): string | undefined => process.env[k] ?? import.meta.env[k];
const hits = new Map<string, number[]>();
const LIMIT = 5;
const WINDOW = 10 * 60 * 1000;
const MSG = {
  ok: { cs: 'Děkuju, dotazník je odeslaný.', en: 'Thank you, the questionnaire has been sent.' },
  invalid: { cs: 'Zkontroluj prosím vyplněné údaje.', en: 'Please check the details you entered.' },
  busy: { cs: 'Příliš mnoho pokusů. Zkus to prosím za chvíli.', en: 'Too many attempts. Please try again shortly.' },
  error: { cs: 'Dotazník se nepodařilo uložit.', en: 'The questionnaire could not be saved.' },
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Keep only answers that match the question's kind and option ids. */
function clean(q: Question, v: unknown): string | string[] | number | undefined {
  const ids = new Set((q.options ?? []).map((o) => o.id));
  if (q.kind === 'one') return typeof v === 'string' && ids.has(v) ? v : undefined;
  if (q.kind === 'many') {
    if (!Array.isArray(v)) return undefined;
    const out = [...new Set(v.filter((x): x is string => typeof x === 'string' && ids.has(x)))];
    return out.length ? out : undefined;
  }
  if (q.kind === 'scale')
    return Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 10 ? (v as number) : undefined;
  const s = str(v, 1500);
  return s || undefined;
}

/** Human-readable answer in Czech for the mail (Zuzka reads Czech whatever language the visitor used). */
function label(q: Question, a: string | string[] | number) {
  if (Array.isArray(a)) return a.map((id) => q.options!.find((o) => o.id === id)!.label.cs).join(', ');
  if (typeof a === 'number') return `${a} / 10`;
  return q.kind === 'one' ? q.options!.find((o) => o.id === a)!.label.cs : a;
}

async function prune(dir: string) {
  const days = Number(env('RETENTION_DAYS') || 90);
  const limit = Date.now() - days * 864e5;
  const files = await readdir(dir).catch(() => [] as string[]);
  for (const f of files) {
    const m = /^(\d{4})-(\d{2})\.jsonl$/.exec(f);
    if (!m) continue;
    const monthEnd = Date.UTC(Number(m[1]), Number(m[2]), 1); // first day of the next month
    if (monthEnd < limit) await unlink(path.join(dir, f)).catch(() => {});
  }
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const lang: Lang = body?.lang === 'en' ? 'en' : 'cs';
  if (!body) return json({ ok: false, message: MSG.invalid[lang] }, 400);

  // Honeypot: bots fill the hidden field. Pretend success, store nothing.
  if (str(body.website_hp, 200)) return json({ ok: true, message: MSG.ok[lang] });

  let ip = 'unknown';
  try {
    ip = clientAddress || ip;
  } catch {
    ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || ip;
  }
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return json({ ok: false, message: MSG.busy[lang] }, 429);
  recent.push(now);
  hits.set(ip, recent);

  const situationId = str(body.situation, 20);
  const flow = flowOf(situationId);
  const name = str(body.name, 120);
  const email = str(body.email, 200);
  const phone = str(body.phone, 40);
  const consent = body.consent === true;
  const adult = body.adult === true;
  const instagram = str(body.instagram, 60);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const phoneOk = !phone || (/^\+?[\d\s()./-]+$/.test(phone) && phone.replace(/\D/g, '').length >= 9);
  if (!flow || !name || !emailOk || !phoneOk || !consent || !adult)
    return json({ ok: false, message: MSG.invalid[lang] }, 422);

  const raw = (body.answers ?? {}) as Record<string, unknown>;
  const answers: Record<string, string | string[] | number> = {};
  for (const q of flow) {
    const v = clean(q, raw[q.id]);
    if (v !== undefined) answers[q.id] = v;
    else if (!q.optional) return json({ ok: false, message: MSG.invalid[lang] }, 422);
  }

  // the chosen contact channel needs its detail
  const ch = String(answers.channel ?? '');
  if ((ch === 'whatsapp' || ch === 'phone') && !phone) return json({ ok: false, message: MSG.invalid[lang] }, 422);
  if (ch === 'instagram' && instagram.replace('@', '').length < 2)
    return json({ ok: false, message: MSG.invalid[lang] }, 422);

  const situation = SITUATIONS.find((s) => s.id === situationId)!;
  const entry = {
    at: new Date().toISOString(),
    lang,
    situation: situationId,
    name,
    email,
    phone,
    instagram,
    adult,
    consent,
    answers,
    mail: 'pending',
  };
  const dir = env('SUBMISSIONS_DIR') || path.join(process.cwd(), 'data', 'submissions');
  const file = path.join(dir, `${entry.at.slice(0, 7)}.jsonl`);
  try {
    await mkdir(dir, { recursive: true });
    await appendFile(file, JSON.stringify(entry) + '\n');
  } catch (e) {
    console.error('[inquiry] store failed', e);
    return json({ ok: false, message: MSG.error[lang] }, 500);
  }
  prune(dir);
  const note = (extra: Record<string, string>) =>
    appendFile(file, JSON.stringify({ at: entry.at, ...extra }) + '\n').catch(() => {});

  const host = env('SMTP_HOST');
  if (!host) {
    console.log('[inquiry] stored, SMTP_HOST not set: no mail sent');
    await note({ mail: 'skipped (no SMTP_HOST)' });
    return json({ ok: true, message: MSG.ok[lang] });
  }

  const tier = home.cs.packages.tiers.find((x) => x.id === PACE_TIER[String(answers.pace)]);
  const qs = [...situation.questions, ...TAIL];
  const lines = [
    `Situace: ${situation.title.cs}`,
    `Jméno: ${name}`,
    `E-mail: ${email}`,
    `Telefon: ${phone || '-'}`,
    ...(instagram ? [`Instagram: ${instagram}`] : []),
    `Jazyk webu: ${lang}`,
    `Navržený balíček: ${tier ? `${tier.title} (${tier.meta})` : 'domluví se na konzultaci'}`,
    '',
    ...qs.filter((q) => answers[q.id] !== undefined).map((q) => `${q.title.cs}\n  → ${label(q, answers[q.id])}`),
    '',
    'Věk 18+: potvrzeno',
    'Souhlas se zpracováním údajů včetně zdravotních: ano',
    `Odesláno: ${new Date(entry.at).toLocaleString('cs-CZ', { timeZone: 'Europe/Prague' })}`,
  ];
  const port = Number(env('SMTP_PORT') || 465);
  const user = env('SMTP_USER');
  const fromAddr = env('MAIL_FROM') || user || '';
  const to = env('MAIL_TO') || 'zuzana.vlastnikova@gmail.com';
  const started = Date.now();
  // Send in the background: the answers are already stored, so a slow SMTP never leaves the form hanging.
  nodemailer
    .createTransport({
      host,
      port,
      secure: port === 465,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      ...(user ? { auth: { user, pass: env('SMTP_PASS') } } : {}),
    })
    .sendMail({
      from: env('MAIL_FROM_NAME') ? { name: env('MAIL_FROM_NAME')!, address: fromAddr } : fromAddr,
      to,
      replyTo: { name, address: email },
      subject: `Nový dotazník: ${situation.title.cs} – ${name}`,
      text: lines.join('\n') + '\n',
    })
    .then(() => {
      console.log(`[inquiry] mail sent via ${host}:${port} in ${Date.now() - started} ms`);
      return note({ mail: 'sent' });
    })
    .catch((e) => {
      console.error(`[inquiry] mail failed via ${host}:${port}:`, e?.code, e?.message);
      return note({ mail: 'failed', error: `${e?.code ?? ''} ${e?.message ?? ''}`.trim() });
    });

  return json({ ok: true, message: MSG.ok[lang] });
};

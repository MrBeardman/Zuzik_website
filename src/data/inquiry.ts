/*
 * The questionnaire "Kde začínáme?" (Nov 2026). Instead of one generic contact form, the visitor first picks
 * her situation and then answers the questions a physiotherapist would ask first, one at a time. The answers
 * end up as a short "card" for Zuzka (mail) and a summary with a suggested package for the visitor.
 *
 * All texts here are NEW COPY for Zuzka's approval (docs/STATUS.md). Ids are stable: the server validates
 * against them and the stored submissions use them, so rename labels freely but never ids.
 *
 * Health data: ask only what Zuzka needs to prepare the free consultation. Nothing here is a diagnosis.
 */
import type { Localized } from '../i18n';

export interface Option {
  id: string;
  label: Localized;
}
export interface Question {
  id: string;
  kind: 'one' | 'many' | 'text' | 'scale';
  title: Localized;
  hint?: Localized;
  options?: Option[];
  optional?: boolean;
  /** text questions: placeholder */
  placeholder?: Localized;
  /** situations whose own questions already cover this shared one */
  skipFor?: string[];
}
export interface Situation {
  id: string;
  title: Localized;
  text: Localized;
  questions: Question[];
}

const t = (cs: string, en: string): Localized => ({ cs, en });
const o = (id: string, cs: string, en: string): Option => ({ id, label: t(cs, en) });

/** "Has your doctor cleared you?" – shared by the clinical situations; drives the gentle note on the result. */
const cleared = (id = 'cleared'): Question => ({
  id,
  kind: 'one',
  title: t('Máš od lékaře zelenou k pohybu?', 'Has your doctor cleared you for exercise?'),
  hint: t(
    'Nevadí, když ještě ne. Jen ať víme, s čím na konzultaci počítat.',
    'It is fine if not yet. It just helps me plan the consultation.',
  ),
  options: [
    o('yes', 'Ano, lékař pohyb doporučil', 'Yes, my doctor recommends exercise'),
    o('not-yet', 'Ještě jsem se neptala', 'I have not asked yet'),
    o('unsure', 'Nevím jistě', 'I am not sure'),
  ],
});

export const SITUATIONS: Situation[] = [
  {
    id: 'mama',
    title: t('Těhotenství a po porodu', 'Pregnancy and after birth'),
    text: t('Pánevní dno, diastáza, záda, návrat do formy', 'Pelvic floor, diastasis, back, getting back in shape'),
    questions: [
      {
        id: 'stage',
        kind: 'one',
        title: t('Kde teď jsi?', 'Where are you right now?'),
        options: [
          o('pregnant', 'Jsem těhotná', 'I am pregnant'),
          o('pp-6w', 'Do 6 týdnů po porodu', 'Up to 6 weeks after birth'),
          o('pp-6m', '6 týdnů až 6 měsíců po porodu', '6 weeks to 6 months after birth'),
          o('pp-1y', '6 až 12 měsíců po porodu', '6 to 12 months after birth'),
          o('pp-more', 'Víc než rok po porodu', 'More than a year after birth'),
        ],
      },
      {
        id: 'birth',
        kind: 'one',
        optional: true,
        title: t('Jak porod proběhl?', 'How did the birth go?'),
        options: [
          o('vaginal', 'Přirozeně', 'Vaginal birth'),
          o('csection', 'Císařským řezem', 'C-section'),
          o('not-yet', 'Ještě jsem nerodila', 'I have not given birth yet'),
        ],
      },
      {
        id: 'concerns',
        kind: 'many',
        title: t('Co tě trápí nebo co bys chtěla zlepšit?', 'What bothers you, or what would you like to improve?'),
        options: [
          o('back', 'Bolest zad nebo pánve', 'Back or pelvic pain'),
          o('leak', 'Únik moči', 'Leaking urine'),
          o('diastasis', 'Rozestup břišních svalů (diastáza)', 'Separated tummy muscles (diastasis)'),
          o('pressure', 'Tlak nebo tíha v pánvi', 'Pressure or heaviness in the pelvis'),
          o('scar', 'Jizva', 'Scar'),
          o('strength', 'Chybí mi síla a kondice', 'I lack strength and fitness'),
          o('shape', 'Chci se vrátit do formy', 'I want to get back in shape'),
        ],
      },
      cleared(),
    ],
  },
  {
    id: 'onco',
    title: t('Po onkologické léčbě', 'After cancer treatment'),
    text: t('Bezpečný návrat k pohybu, otok, rameno, únava', 'A safe return to movement, swelling, shoulder, fatigue'),
    questions: [
      {
        id: 'diagnosis',
        kind: 'one',
        optional: true,
        title: t('O jakou diagnózu jde?', 'What was the diagnosis?'),
        hint: t('Nepovinné. Napiš jen to, co sdílet chceš.', 'Optional. Share only what you want to.'),
        options: [
          o('breast', 'Rakovina prsu', 'Breast cancer'),
          o('gyn', 'Gynekologické onkologické onemocnění', 'Gynaecological cancer'),
          o('other', 'Jiné', 'Other'),
          o('private', 'Nechci uvádět', 'I prefer not to say'),
        ],
      },
      {
        id: 'phase',
        kind: 'one',
        title: t('Ve které fázi teď jsi?', 'Which phase are you in now?'),
        options: [
          o('during', 'Léčba ještě probíhá', 'Treatment is still ongoing'),
          o('0-6m', 'Do 6 měsíců po léčbě', 'Up to 6 months after treatment'),
          o('6-24m', '6 měsíců až 2 roky po léčbě', '6 months to 2 years after treatment'),
          o('2y+', 'Víc než 2 roky po léčbě', 'More than 2 years after treatment'),
        ],
      },
      {
        id: 'concerns',
        kind: 'many',
        title: t('Co tě teď nejvíc omezuje?', 'What limits you most right now?'),
        options: [
          o('swelling', 'Otok paže nebo nohy (lymfedém)', 'Swelling of an arm or leg (lymphoedema)'),
          o('shoulder', 'Omezený pohyb ramene', 'Limited shoulder movement'),
          o('scar', 'Jizva, tah nebo bolest', 'Scar, tightness or pain'),
          o('fatigue', 'Únava', 'Fatigue'),
          o('strength', 'Chci zpátky sílu a kondici', 'I want my strength and fitness back'),
          o('fear', 'Bojím se začít', 'I am afraid to start'),
        ],
      },
      cleared(),
    ],
  },
  {
    id: 'pain',
    title: t('Bolest zad a kloubů', 'Back and joint pain'),
    text: t('Krk, ramena, záda, kyčle, držení těla', 'Neck, shoulders, back, hips, posture'),
    questions: [
      {
        id: 'where',
        kind: 'many',
        title: t('Kde to bolí?', 'Where does it hurt?'),
        options: [
          o('neck', 'Krk', 'Neck'),
          o('shoulder', 'Ramena', 'Shoulders'),
          o('upper', 'Horní záda', 'Upper back'),
          o('lower', 'Bedra', 'Lower back'),
          o('hips', 'Pánev a kyčle', 'Pelvis and hips'),
          o('knees', 'Kolena', 'Knees'),
          o('other', 'Jinde', 'Somewhere else'),
        ],
      },
      {
        id: 'level',
        kind: 'scale',
        title: t('Jak silná ta bolest obvykle je?', 'How strong is the pain usually?'),
        hint: t('0 = žádná, 10 = nejhorší, jakou si dokážeš představit', '0 = none, 10 = the worst you can imagine'),
      },
      {
        id: 'since',
        kind: 'one',
        title: t('Jak dlouho to trvá?', 'How long has it been going on?'),
        options: [
          o('weeks', 'Pár týdnů', 'A few weeks'),
          o('months', 'Několik měsíců', 'Several months'),
          o('year', 'Víc než rok', 'More than a year'),
          o('returns', 'Pořád se to vrací', 'It keeps coming back'),
        ],
      },
      {
        id: 'checked',
        kind: 'one',
        title: t('Byla jsi s tím u lékaře?', 'Have you seen a doctor about it?'),
        options: [
          o('diagnosis', 'Ano, mám diagnózu', 'Yes, I have a diagnosis'),
          o('no-result', 'Ano, ale bez jasného závěru', 'Yes, but without a clear answer'),
          o('no', 'Ne', 'No'),
        ],
      },
    ],
  },
  {
    id: 'rehab',
    title: t('Po operaci nebo úrazu', 'After surgery or an injury'),
    text: t('Od rehabilitace zpátky k plné zátěži', 'From rehab back to full strength'),
    questions: [
      {
        id: 'what',
        kind: 'text',
        title: t('Co se stalo?', 'What happened?'),
        placeholder: t('Např. operace kolene, zlomené zápěstí…', 'E.g. knee surgery, broken wrist…'),
      },
      {
        id: 'when',
        kind: 'one',
        title: t('Kdy to bylo?', 'When was it?'),
        options: [
          o('6w', 'Před méně než 6 týdny', 'Less than 6 weeks ago'),
          o('3m', '6 týdnů až 3 měsíce', '6 weeks to 3 months ago'),
          o('1y', '3 až 12 měsíců', '3 to 12 months ago'),
          o('more', 'Víc než před rokem', 'More than a year ago'),
        ],
      },
      {
        id: 'physio',
        kind: 'one',
        title: t('Chodila jsi už na rehabilitaci?', 'Have you had physiotherapy already?'),
        options: [
          o('done', 'Ano, je ukončená', 'Yes, it is finished'),
          o('ongoing', 'Ano, ještě probíhá', 'Yes, it is ongoing'),
          o('no', 'Ne', 'No'),
        ],
      },
      cleared(),
    ],
  },
  {
    id: 'strong',
    title: t('Chci být fit', 'I want to get fit'),
    text: t(
      'Zesílit, zhubnout, zpevnit postavu nebo nabrat kondici',
      'Get stronger, lose weight, tone up or build stamina',
    ),
    // gym experience is asked in the shared tail (TAIL 'experience'), so not here: ids must be unique per flow
    questions: [
      {
        id: 'goals',
        kind: 'many',
        title: t('Co je pro tebe hlavní?', 'What matters most to you?'),
        options: [
          o('strength', 'Být silnější', 'Getting stronger'),
          o('posture', 'Lepší držení těla', 'Better posture'),
          o('fitness', 'Kondice a energie', 'Fitness and energy'),
          o('body', 'Postava a hubnutí', 'Body shape and weight'),
          o('confidence', 'Jistota v posilovně', 'Confidence in the gym'),
          o('back', 'Zdravá záda', 'A healthy back'),
        ],
      },
      {
        id: 'limits',
        kind: 'one',
        title: t('Omezuje tě něco zdravotně?', 'Does anything limit you health-wise?'),
        options: [
          o('none', 'Nic mě neomezuje', 'Nothing limits me'),
          o('some', 'Ano, něco ano (napíšu na konci)', 'Yes, something does (I will write it at the end)'),
        ],
      },
    ],
  },
];

/** The shared tail: pace, plan, time of day, place and the visitor's own words. */
export const TAIL: Question[] = [
  {
    id: 'goal',
    kind: 'text',
    optional: true,
    skipFor: ['strong'],
    title: t('Jaký je tvůj hlavní cíl?', 'What is your main goal?'),
    placeholder: t(
      'Třeba: zvednout dítě bez bolesti zad, vrátit se k běhu, cítit se silnější…',
      'E.g. lift my child without back pain, get back to running, feel stronger…',
    ),
  },
  {
    id: 'experience',
    kind: 'one',
    optional: true,
    title: t('Jaké máš zkušenosti s posilovnou?', 'How much gym experience do you have?'),
    options: [
      o('none', 'V posilovně jsem ještě nebyla', "I've never been to a gym"),
      o('alone', 'Chodila jsem sama', "I've trained on my own"),
      o('coach', 'Chodila jsem s trenérem / trenérkou', "I've trained with a coach"),
      o('regular', 'Teď chodím pravidelně', 'I train regularly now'),
    ],
  },
  {
    id: 'pace',
    kind: 'one',
    title: t('Jak často by sis představovala trénink?', 'How often would you like to train?'),
    options: [
      o('1', '1× týdně', 'Once a week'),
      o('2', '2× týdně', 'Twice a week'),
      o('3', '3× týdně', 'Three times a week'),
      o('unsure', 'Nevím, poraď mi', 'Not sure, advise me'),
    ],
  },
  {
    id: 'plan',
    kind: 'one',
    optional: true,
    title: t('Zajímá tě i plán tréninku a výživy?', 'Are you interested in a training and nutrition plan too?'),
    hint: t('Plán na míru jde přidat ke každému balíčku.', 'A custom plan can be added to any package.'),
    options: [
      o('yes', 'Ano', 'Yes'),
      o('maybe', 'Možná, ráda se zeptám', 'Maybe, I would like to ask'),
      o('no', 'Ne', 'No'),
    ],
  },
  {
    id: 'days',
    kind: 'many',
    optional: true,
    title: t('Které dny by ti vyhovovaly?', 'Which days would suit you?'),
    options: [
      o('mon', 'Pondělí', 'Monday'),
      o('tue', 'Úterý', 'Tuesday'),
      o('wed', 'Středa', 'Wednesday'),
      o('thu', 'Čtvrtek', 'Thursday'),
      o('fri', 'Pátek', 'Friday'),
      o('sat', 'Sobota', 'Saturday'),
      o('sun', 'Neděle', 'Sunday'),
    ],
  },
  {
    id: 'times',
    kind: 'many',
    optional: true,
    title: t('Kdy se ti trénink nejlíp hodí?', 'When suits you best?'),
    options: [
      o('morning', 'Ráno', 'Early morning'),
      o('forenoon', 'Dopoledne', 'Late morning'),
      o('afternoon', 'Odpoledne', 'Afternoon'),
      o('evening', 'Večer', 'Evening'),
    ],
  },
  {
    id: 'channel',
    kind: 'one',
    title: t('Jak se ti mám ozvat?', 'How should I get in touch?'),
    options: [
      o('whatsapp', 'WhatsApp', 'WhatsApp'),
      o('instagram', 'Instagram', 'Instagram'),
      o('email', 'E-mail', 'Email'),
      o('phone', 'Telefon', 'Phone'),
    ],
  },
  {
    id: 'source',
    kind: 'one',
    optional: true,
    title: t('Jak ses o mně dozvěděla?', 'How did you hear about me?'),
    options: [
      o('instagram', 'Instagram', 'Instagram'),
      o('poster', 'Plakát ve fitku', 'Poster at the gym'),
      o('gymweb', 'Web fitness centra', "The gym's website"),
      o('referral', 'Doporučení', 'Recommendation'),
      o('other', 'Jinak', 'Other'),
    ],
  },
  {
    id: 'note',
    kind: 'text',
    optional: true,
    title: t('Chceš mi ještě něco říct?', 'Anything else you want me to know?'),
    placeholder: t(
      'Cokoli, co bych měla vědět předem. Klidně i to, z čeho máš obavy.',
      'Anything I should know in advance, including what worries you.',
    ),
  },
];

/** The packages a "pace" answer points to (prices from the packages section). */
export const PACE_TIER: Record<string, string> = { '1': 'habit', '2': 'rhythm', '3': 'all-in' };

/** Questions whose "not cleared / unsure" answer triggers the doctor note on the result. */
export const CLEARANCE_IDS = ['cleared'];

/** The whole flow of a situation. */
export const flowOf = (id: string): Question[] | undefined => {
  const s = SITUATIONS.find((x) => x.id === id);
  return s ? [...s.questions, ...TAIL.filter((q) => !q.skipFor?.includes(s.id))] : undefined;
};

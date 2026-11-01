# Brand & design direction

**Idea:** *care that strengthens.* A hospital-grade physiotherapist who is also a warm, approachable coach.
The page should feel calm, soft and premium (paper, light, breath), and every section should quietly prove
expertise (FN Bulovka, DNS, oncology rehab, lymphatic drainage, pregnancy therapy).

## Kept from the first site
- Colours: cream `#F5F5F3`, cream-deep `#ECEBE8`, paper `#FFF`, ink `#1A1A1A`, stone `#B4B4B0`, and one warm
  accent rose `#B0837A` (Zuzka's colour – sparingly). Added: night `#15120F` for the one dark band and the
  footer, `--rose-ink #8E6158` for small rose text on cream (contrast).
- Type: Newsreader (display, light weights, italic for the accent word) + Manrope (text/UI).
- Signature shapes: the **arch** (portrait frames, card tops) and the three organic motifs seed / petal /
  blade (`src/data/motifs.ts`). Brand mark = seed (ink) + petal (rose).

## Atmosphere
- Four huge pre-blurred colour fields drift on 46–64 s loops (transform only).
- 26 motifs scattered down the page margins float on their own and drift slightly with scroll.
- The **thread**: one rose line runs down the margin and swoops across between sections, drawn as you
  scroll, with a "breathing" seed at its tip. It is the page's movement path.
- Paper grain over everything. Nothing reacts to the cursor.

## Motion rules
- Calm and precise, no bounce. Ease-out `cubic-bezier(.22,1,.36,1)`, 400–1100 ms for reveals.
- **Breath** is the rhythm: 11 s (5.5 in, 5.5 out) – hero rings, "nádech / výdech" label, thread tip.
- Headings rise line by line from masks; the accent word gets a hand-drawn underline.
- Line icons draw themselves; process steps light up one after another along a drawn rail.
- Off-screen loops pause; `prefers-reduced-motion` turns all of it off (thread shown fully drawn).

## Voice
Informal "ty", first person, feminine forms (as on the first site). Short sentences, reassuring, concrete.
Never invent numbers or claims.

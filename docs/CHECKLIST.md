# Project checklist (verify-loop)

Honza's notes on this site, turned into checks. The verify-loop checker reads this on every round, on top of
the astro-site profile. Add a line whenever a note has to be given twice.

## Text
- No glyph is clipped anywhere: heading masks (`.zz-line`) leave room for ascenders, Czech carons (Č, Š, Ž)
  and italic overhangs; facts `clippedText` must be empty apart from the scrolling credentials ribbon.
  (Nov 1: tops of "Silná." cut by the line mask.)

## Motion
- Nothing jumps: every visual change on reveal or hover is a transition. Facts `jumpOnReveal` and
  `jumpOnHover` must be empty. (Nov 1: care icons' dot, vertebrae and arm snapped on hover.)
- Frequent controls answer at once: tabs, toggles and accordions show a change within 100 ms and settle within
  450 ms (facts `slowControls`). (Nov 1: qualification tabs felt delayed.)
- Switching tabs never moves the page (facts `shiftOnClick`). (Nov 1: About tabs shifted everything by
  the panel height difference.)
- Motion is detailed and smooth, not basic: reveals are choreographed (parts arrive in sequence with
  overlapping, eased timing, not one block fading in), icons draw stroke by stroke, and nothing moves
  linearly or with a default `ease`. Checker: compare the reveal frames, and flag any section where a
  whole block simply fades or slides in as one piece. (Nov 1: care cards' animation "very basic".)
- Calm still applies: no bounce, no cursor gimmicks (astro-site profile).

## Header
- When scrolled, nothing behind the header is readable through it, over light and over dark sections.

## Photos
- Real photos of Zuzka are used where they exist (cut-outs in `public/img/`); placeholders only where no
  photo exists yet, and those still say which shot belongs there.
- Photos with clients appear only once STATUS.md records the clients' consent (workshop photos: recorded).

## Copy
- Situations and questions fit anyone, including people without a specific problem who just want to get
  fit (stronger, lose weight, tone up). (Nov 1: "Chci být silná" was too narrow.)

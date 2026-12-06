/**
 * hud/counter/captions.js : every word the counter says (docs/copy/counter-captions.md, final; Writer D).
 * IDs match the copy file so the punch-up log can refer to them. Text is transcribed exactly,
 * with typographic apostrophes. Only C05-02b says the word the ledger counts (twice); the module
 * wraps each one in its own data-please span when it renders. Do not add another.
 *
 * THRESHOLDS: px is a scroll position (inches x 96). mode is the counter mode it may show in
 * (display rule 6). crossed: it starts only when its threshold is crossed going down (C01-01:
 * a visitor who lands below it gets the pill silently), though scrubbing back restores it once seen.
 * live 'half': px = runtime.docPx / 2. at: [act, local] for a caption tied to an act's own
 * position (local px from the act's top, nominal for the act heights below and scaled to the real
 * one; 'enter' = the moment the act becomes current), with to: the local px its window ends at.
 * Producer note (2026-12-05): a caption is owned by its stretch of scroll. Each part shows from its
 * window's start and stays until both SPAN px of scroll and HOLD_MS of time on screen have passed
 * (whichever is later), never past the next caption's threshold or out of its act; parts play in
 * order; scrubbing back into a window restores that part. span fixes a part's window. sofar: a
 * running-total line, shown only while the pill agrees (none left: distance captions are milestones,
 * producer 2026-12-06, so C01-01a is an ordinary part). also: other modes a caption may play in
 * (C03-03's 20,736 px falls after Act 4, mode shiver, becomes current on any portrait phone).
 */
export const SPAN = 900;
export const HOLD_MS = 4000;
export const PLEASE_N = 2;

export const THRESHOLDS = [
  { id: 'C01-01', px: 1440, mode: 'pill', crossed: true, parts: [
    { text: '15 inches. That’s one bowling pin, standing up.' },
    { text: 'You also passed a credit card and a sheet of paper. I didn’t want to interrupt.' },
  ] },
  { id: 'C01-02', px: 2784, mode: 'pill', parts: [{ text: '29 in: one tennis racquet, the longest the rules allow.' }] },
  { id: 'C01-03', px: 3456, mode: 'pill', parts: [{ text: '3 ft: a tennis net, at the center. You cleared it.' }] },

  { id: 'C02-01', px: 4032, mode: 'pill', parts: [{ text: '3 ft 6 in: the same net, at the posts. It’s higher at the edges. You cleared that too.' }] },
  { id: 'C02-02', px: 5760, mode: 'pill', parts: [{ text: '5 ft: a badminton net. A different net. I just like nets.' }] },
  { id: 'C02-03', px: 7680, mode: 'pill', parts: [{ text: '6 ft 8 in: a standard door. No reason. I just think doors are nice.' }] },
  { id: 'C02-04', px: 9216, mode: 'pill', parts: [{ text: '8 ft: a soccer goal’s crossbar. You’ve gone over the bar. In soccer, that’s a miss. Just saying.' }] },
  { id: 'C02-05', px: 10356, mode: 'pill', parts: [{ text: '9 ft: one table tennis table, end to end. All that back and forth. Kind of like us.' }] },

  { id: 'C03-01', px: 11520, mode: 'pill', parts: [{ text: '10 ft: the height of a basketball rim. You’ve scrolled high enough to dunk. Don’t dunk on me.' }] },
  { id: 'C03-02', px: 14976, mode: 'pill', parts: [{ text: 'About 13 ft: a large African elephant, at the shoulder. Your ticket has been upgraded to Elephant.' }] },
  { id: 'C03-03', px: 20736, mode: 'pill', also: ['shiver'], parts: [{ text: 'About 18 ft: one tall giraffe. Hooves at the top of the page, head right about here.' }] },

  { id: 'C04-01', px: 23040, mode: 'shiver', parts: [{ text: 'About 20 ft: a very large great white shark. I’m not telling you that to make you stop. Unless it’s working.' }] },
  { id: 'C04-02', px: 27648, mode: 'shiver', parts: [{ text: '24 ft: the full width of a soccer goal. You keep getting through. I need a better goalkeeper.' }] },

  { id: 'C05-02', px: 37795, mode: 'pill', parts: [
    { text: '32 ft 10 in: the top platform of a diving tower.' },
    { text: 'Please don’t look down. Please don’t dive. There’s no shame in the ladder.' },
    { text: 'Officially it’s called the 10-meter platform. That one got past me.' },
  ] },

  { id: 'C06-01', px: 43200, mode: 'pill', parts: [{ text: 'The counter is also on hold. It’s fine. It’s company.' }] },
  { id: 'C06-02', px: 46080, mode: 'pill', parts: [{ text: '40 ft: one 40-foot shipping container. For once, the name is the measurement.' }] },
  { id: 'C06-03', px: 46656, mode: 'pill', parts: [
    { text: '40 ft 6 in: update, one very large T. rex (measured from a real skeleton).' },
    { text: 'Longer than the container by exactly six inches. The T. rex would like that noted.' },
  ] },
  { id: 'C06-04', px: 47616, mode: 'pill', parts: [{ text: 'Noted. (For the T. rex.)' }] },
  { id: 'C06-05', live: 'half', mode: 'pill', parts: [{ text: 'Exactly halfway down the page. The second half is the same length. I checked.' }] },
  { id: 'C06-06', px: 50688, mode: 'pill', parts: [
    { text: '44 ft: a pickleball court. It’s exactly the size of a doubles badminton court.' },
    { text: 'That’s true. It’s the most peaceful fact I know.' },
  ] },
  { id: 'C06-07', px: 54000, mode: 'pill', parts: [{ text: 'This is the counter’s hold music. It’s just the numbers going up. It’s mostly percussion.' }] },

  { id: 'C07-01', px: 59904, mode: 'float', parts: [{ text: '52 ft. I know something about this long. I’m not going to say what.' }] },

  { id: 'C10-01', at: ['act10-corrections', 'enter'], to: 600, mode: 'honest', parts: [{ text: 'Back in the pill. Right way up.' }] },
  { id: 'C10-03', px: 89856, mode: 'honest', parts: [
    { text: '78 ft. Honest figure. The length of a tennis court, baseline to baseline.' },
    { text: 'It feels good to be accurate.' },
  ] },
  { id: 'C10-04', px: 93000, mode: 'honest', parts: [{ text: '{length}. Honest figure. I couldn’t find anything exactly this long. I’m not going to make something up.' }] },
];

/** Act-driven captions (counter:say from the act; matched by id, else by text). ids: the copy file's
 *  IDs; C09-10 (or C09-10b) is a press of Act 9's [Change the dream]. */
export const EVENTS = {
  rewards: { id: 'C05-01', pill: 'Scroll Rewards: 0 points', say: 'Balance: 0. It’s a very exclusive program.', ms: 3000 },
  refuse: { id: 'C07-02', slot: 'I’d rather not say.' },
  light: { id: 'C07-04', line: '{ns} ns of light', say: 'Light goes just under a foot per nanosecond. So the two numbers almost match.' },
  dream: { ids: ['C09-10', 'C09-10b'], say: 'Distance: a different dream.', ms: 2000 },
};

/** Nominal act heights the copy's local px refer to (scaled to the real heights at run time). */
export const NOMINAL = { 'act07-not-jeff': 11000, 'act09-fever-dream': 11000, 'act10-corrections': 7000 };
/** The shells as built ([top, height] px): used until the counter has measured the act itself from
 *  the runtime's progress (two frames inside it), so a retuned height corrects itself. */
export const SHELLS = {
  'act07-not-jeff': [56000, 11000], 'act08-structural-failure': [67000, 10000],
  'act09-fever-dream': [77000, 11000], 'act10-corrections': [88000, 7000],
};
export const ACT8 = 'act08-structural-failure';

/** Act 7 fallbacks if a jump lands past a beat before the act has spoken (nominal local px). */
export const ACT7 = { id: 'act07-not-jeff', refuse: 4800, light: 6000 };

/** Act 9, mode absurd: held for the beat's whole range (nominal local px, read at mid-screen like the act's scenes). */
export const ACT9 = 'act09-fever-dream';
export const ABSURD = [
  { id: 'C09-01', to: 1300, pill: 'fantasy', say: 'Units: fantasy.' },
  { id: 'C09-02', to: 2200, pill: 'read-only', say: 'Distance: read-only.' },
  { id: 'C09-03', to: 3200, pill: 'warm', say: 'Distance: warm.' },
  { id: 'C09-04a', to: 3550, pill: '{moon}', say: 'You have scrolled to the Moon.' },
  { id: 'C09-04b', to: 3900, pill: 'blue', say: 'Distance: blue.' },
  { id: 'C09-04c', to: 4200, pill: 'a Tuesday', say: 'Distance: a Tuesday.', tuesday: 'Distance: a Tuesday. (Today, actually.)' },
  { id: 'C09-05', to: 5200, pill: 'manager', say: 'Height: manager.' },
  { id: 'C09-06', to: 6500, pill: '∞ − 6 in', say: 'Distance: infinity, minus six inches.' },
  { id: 'C09-07', to: 7600, pill: '11% soup', say: 'Distance: 11% soup.' },
  { id: 'C09-08', to: 8400, pill: 'in my pocket', say: 'Distance: in my pocket.' },
  { id: 'C09-09', to: 9200, pill: 'all of it', say: 'Distance: all of it, at once.' },
  { id: 'C09-10', to: 10000, pill: '{moon+1}', say: 'One mile past the Moon. Sorry, Moon.' },
  { id: 'C09-11', to: 10700, pill: 'one thumb', say: 'Distance: one thumb.' },
  { id: 'C09-12', to: 11000, pill: 'waking up...', say: 'Distance: waking up...' },
];

/** Act 10, mode honest: "Recalibrating..." until local 600 (C10-01's caption is in THRESHOLDS). */
export const ACT10 = { id: 'act10-corrections', recal: 600, pill: 'Recalibrating...', tag: 'honest' };

/** Act 11, mode final. */
export const FINAL = { say: 'Nothing left to measure.', holdMs: 2500, fadeMs: 600 };

/** Scrolling back up (section 6): upward crossings only, at most one every 10 s, never in Act 11. */
export const REVERSE = {
  1440: 'Under one bowling pin again. It’s still standing.',
  20736: 'Back under the giraffe. It didn’t notice.',
  46656: 'Back above the T. rex. It’s still six inches longer. Nothing has changed.',
  dream: 'Going back into the dream? Fine. I’ll correct it later.',
  other: 'Going up. The number goes down. That’s how it works.',
};

/** The tap panel, How I measure (section 7), by mode. */
export const PANEL = {
  pill: [
    'How I measure: the official CSS spec says 96 pixels make an inch. Your phone’s actual glass may disagree. Take it up with the spec.',
    'Fine print: I measure from the top of the page to the top of your screen. Your thumb has probably gone farther. I don’t count the thumb’s extra trips.',
  ],
  float: ['How I measure: the same way as before. 96 pixels to the inch. I’ve just stopped comparing.'],
  debris: ['I can’t. I’m upside down.'],
  absurd: ['How I measure: in fantasy.'],
  honest: ['How I measure: 96 pixels to the inch, from the top of the page to the top of your screen. No Moons. I checked twice.'],
};
PANEL.shiver = PANEL.pill;

/** The pill becomes tappable once Act 2’s footnote (02-12, Act 2 + 6,700 px) has entered the viewport. */
export const FOOTNOTE_Y = 10200;
export const REVEAL_Y = 1440;

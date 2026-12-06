/**
 * hud/counter/objects.js : the comparison objects (docs/copy/counter-captions.md section 4, final).
 * px = inches x 96 (CSS Values 4, absolute lengths: 96 px = 1 in). Rows ascend by size.
 * announce: false marks the rows the counter passes without a word (Act 8) and the whale it withholds (Act 7).
 * Sources (kept in comments so the shipped strings carry no absolute URLs):
 *   card       ISO/IEC 7810 ID-1, en.wikipedia.org/wiki/ISO/IEC_7810
 *   letter     en.wikipedia.org/wiki/Letter_(paper_size)
 *   pin        USBC spec via en.wikipedia.org/wiki/Bowling_pin
 *   racquet    ITF Rules of Tennis 2026, Appendix II, world.tennis/media/7221/2026-rules-of-tennis-english.pdf
 *   netCenter  ITF Rule 1 (same PDF);  netPost  ITF Rule 1 (same PDF)
 *   badminton  BWF Laws 1.10, worldbadminton.com/rules
 *   door       finehomebuilding.com/project-guides/windows-doors/exterior-doors-decoded
 *   crossbar   Laws of the Game, Law 1, thefa.com (law-1, the field of play)
 *   tableTennis dlgsc.wa.gov.au sports dimensions guide, table tennis
 *   rim        britannica.com/sports/basketball/Play-of-the-game
 *   elephant   britannica.com/animal/African-savanna-elephant
 *   giraffe    britannica.com/animal/giraffe
 *   shark      ocean.si.edu/node/108412
 *   goalWidth  Laws of the Game, Law 1 (same FA page)
 *   platform   cits.wa.gov.au sports dimensions guide, diving
 *   container  ISO 668, en.wikipedia.org/wiki/ISO_668
 *   trex       fieldmuseum.org/blog/how-well-do-you-know-sue
 *   pickleball usapickleball.org/what-is-pickleball/layout-of-the-court/
 *   whale52    fisheries.noaa.gov/species/sperm-whale
 *   lane       topendsports.com/sport/tenpin/dimensions.htm
 *   pitch      Official Baseball Rules 2.04 via umpirebible.com/OBR16/2.0.htm
 *   cricket    ICC clause 6.1; chain = 66 ft, en.wikipedia.org/wiki/Chain_(unit)
 *   sphinx     britannica.com/topic/Great-Sphinx
 *   court      ITF Rule 1 (ITF PDF above)
 *   blueWhale  fisheries.noaa.gov/species/blue-whale
 *   moon       science.nasa.gov/moon/facts/
 *   light      the metre fixes c = 299,792,458 m/s (BIPM); 1 in = 0.0254 m exactly (1959)
 */
export const OBJECTS = [
  { id: 'card', label: 'Credit card, long side', inches: 3.37, px: 324, act: 1, captionId: 'C01-01', announce: true, source: 'ISO/IEC 7810 ID-1', certainty: 'certain' },
  { id: 'letter', label: 'US Letter paper, long side', inches: 11, px: 1056, act: 1, captionId: 'C01-01', announce: true, source: 'US Letter paper size', certainty: 'certain' },
  { id: 'pin', label: 'Tenpin bowling pin, height', inches: 15, px: 1440, act: 1, captionId: 'C01-01', announce: true, source: 'USBC specification', certainty: 'certain' },
  { id: 'racquet', label: 'Tennis racquet, maximum legal length', inches: 29, px: 2784, act: 1, captionId: 'C01-02', announce: true, source: 'ITF Rules of Tennis 2026, Appendix II', certainty: 'certain' },
  { id: 'netCenter', label: 'Tennis net, height at the center', inches: 36, px: 3456, act: 1, captionId: 'C01-03', announce: true, source: 'ITF Rules of Tennis 2026, Rule 1', certainty: 'certain' },
  { id: 'netPost', label: 'Tennis net, height at the posts', inches: 42, px: 4032, act: 2, captionId: 'C02-01', announce: true, source: 'ITF Rules of Tennis 2026, Rule 1', certainty: 'certain' },
  { id: 'badminton', label: 'Badminton net, height at the center', inches: 60, px: 5760, act: 2, captionId: 'C02-02', announce: true, source: 'BWF Laws of Badminton 1.10', certainty: 'certain' },
  { id: 'door', label: 'Standard entry door, height', inches: 80, px: 7680, act: 2, captionId: 'C02-03', announce: true, source: 'Fine Homebuilding, exterior doors', certainty: 'common standard' },
  { id: 'crossbar', label: 'Soccer goal crossbar, lower edge', inches: 96, px: 9216, act: 2, captionId: 'C02-04', announce: true, source: 'Laws of the Game, Law 1', certainty: 'certain' },
  { id: 'tableTennis', label: 'Table tennis table, length', inches: 107.87, px: 10356, act: 2, captionId: 'C02-05', announce: true, source: 'WA sports dimensions guide, table tennis', certainty: 'certain' },
  { id: 'rim', label: 'Basketball rim, height', inches: 120, px: 11520, act: 3, captionId: 'C03-01', announce: true, source: 'Britannica, basketball', certainty: 'certain' },
  { id: 'elephant', label: 'Large African savanna elephant, shoulder height', inches: 156, px: 14976, act: 3, captionId: 'C03-02', announce: true, source: 'Britannica, African savanna elephant', certainty: 'approximate' },
  { id: 'giraffe', label: 'Tall male giraffe', inches: 216, px: 20736, act: 3, captionId: 'C03-03', announce: true, source: 'Britannica, giraffe', certainty: 'approximate' },
  { id: 'shark', label: 'Great white shark, the biggest', inches: 240, px: 23040, act: 4, captionId: 'C04-01', announce: true, source: 'Smithsonian Ocean, great white shark', certainty: 'approximate' },
  { id: 'goalWidth', label: 'Soccer goal, width', inches: 288, px: 27648, act: 4, captionId: 'C04-02', announce: true, source: 'Laws of the Game, Law 1', certainty: 'certain' },
  { id: 'platform', label: 'Top platform of a diving tower (10 m)', inches: 393.70, px: 37795, act: 5, captionId: 'C05-02', announce: true, source: 'WA sports dimensions guide, diving', certainty: 'certain' },
  { id: 'container', label: '40-foot shipping container, length', inches: 480, px: 46080, act: 6, captionId: 'C06-02', announce: true, source: 'ISO 668', certainty: 'certain' },
  { id: 'trex', label: 'Large T. rex skeleton', inches: 486, px: 46656, act: 6, captionId: 'C06-03', announce: true, source: 'Field Museum', certainty: 'certain for that specimen' },
  { id: 'pickleball', label: 'Pickleball court, length', inches: 528, px: 50688, act: 6, captionId: 'C06-06', announce: true, source: 'USA Pickleball, court layout', certainty: 'certain' },
  { id: 'whale52', label: 'Large male sperm whale', inches: 624, px: 59904, act: 7, captionId: 'C07-01', announce: false, source: 'NOAA Fisheries, sperm whale', certainty: 'approximate' },
  { id: 'lane', label: 'Bowling lane, foul line to head pin', inches: 720, px: 69120, act: 8, captionId: null, announce: false, source: 'Topend Sports, tenpin dimensions', certainty: 'certain' },
  { id: 'pitch', label: 'Baseball pitching distance', inches: 726, px: 69696, act: 8, captionId: null, announce: false, source: 'Official Baseball Rules 2.04', certainty: 'certain' },
  { id: 'cricket', label: 'Cricket pitch (one chain)', inches: 792, px: 76032, act: 8, captionId: null, announce: false, source: 'ICC clause 6.1', certainty: 'certain' },
  { id: 'sphinx', label: 'Great Sphinx of Giza, height', inches: 792, px: 76032, act: 10, captionId: null, announce: false, source: 'Britannica, Great Sphinx', certainty: 'approximate' },
  { id: 'court', label: 'Tennis court, length', inches: 936, px: 89856, act: 10, captionId: 'C10-03', announce: true, source: 'ITF Rules of Tennis 2026, Rule 1', certainty: 'certain' },
  { id: 'blueWhale', label: 'Blue whale, North Atlantic and North Pacific', inches: 1080, px: 103680, act: 11, captionId: null, announce: false, source: 'NOAA Fisheries, blue whale', certainty: 'approximate' },
  { id: 'moon', label: 'The Moon, average distance from Earth', inches: 15133852800, px: 1452849868800, act: 9, captionId: 'C09-04a', announce: false, source: 'NASA, Moon facts', certainty: 'certain (an average)' },
];

/** Light in a vacuum covers 11.8029 in per nanosecond (299,792,458 m/s over 0.0254 m/in). */
export const IN_PER_NS = 0.299792458 / 0.0254;
export const IN_PER_MILE = 63360;
export const MOON_MILES = 238855;

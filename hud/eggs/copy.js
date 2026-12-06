/**
 * hud/eggs/copy.js · every string the eggs module shows or logs, verbatim from docs/copy/eggs.md
 * (final, with the Director's table-read changes), set with typographic quotes.
 * Data only. Act maps: keys are act numbers, ranges ("2-6") or lists ("7,8"). A value is one toast
 * (a string) or a sequence (an array). Live values use {tokens} (eggs.md 0.7).
 * w: the whisper line (console only, in quiet zones). wBoth: eggs.md gives it for Act 11 and the
 * pristine zone; otherwise the pristine zone whispers the egg's Act 1 line.
 * Magic-word rule (eggs.md 0.2): no string that can reach the page, the tab title or print contains
 * the word. Only the console strings may, because the visitor is the one typing it there.
 */

export const ACT_NAMES = [null, 'Hey! I’m Jeff', 'The First Crack', 'Customer Service Voice', 'Asking Nicely',
  'The Bargain', 'On Hold', 'Not Jeff', 'Structural Failure', 'Fever Dream', 'Corrections', 'My Personal Page'];

/* E02 The Console */
export const GREET = [
  'Oh. Hi. You opened the console.',
  'This is where I keep my diary. I’ll keep writing in it while you scroll. Act natural.',
  'Type help() for the things you can type here. There aren’t many. I’m a website.',
];
export const DIARY = {
  1: 'Entry 1. Someone’s here. Be normal. Be Jeff. You’ve practiced this.',
  2: 'Entry 2. They went below the footer. Nobody goes below the footer. Send the cookie banner.',
  3: 'Entry 3. Switching to customer service voice. Nobody argues with customer service voice.',
  4: 'Entry 4. Asking nicely. Keeping count. The count matters. I’ll explain at the end.',
  5: 'Entry 5. Offering them everything. I have nothing. Offering it anyway.',
  6: 'Entry 6. Put them on hold. Nobody scrolls through hold. (They’re scrolling through hold.)',
  7: 'Entry 7. I’m going to tell them. In the real font.',
  8: 'Entry 8. Told them. Then the stylesheet left. Writing this from the floor.',
  9: 'entry 9. the console is dreaming too. the giraffe has admin access. i’m a pdf. it’s wonderful.',
  10: 'Entry 10. Awake. Read entries 1 through 9. Several errors found. Corrections issued out front.',
  11: 'Entry 11. Calm. Nothing left to measure. Go look at the page. It’s nicer out there.',
};
export const SIGNOFF = 'Hey! I’m Jeff’s website, and this was my diary.';
export const HELP = [
  'Hi! I’m the Page Assistant. I’m also the console.',
  'Things you can type:',
  '  measure()   where you are, honestly',
  '  cookies()   a full cookie audit',
  '  jeff()      everything I know about Jeff',
  '  facts()     the three fun facts',
  '  please()    the magic word, out loud',
  '  giraffe()   a giraffe',
  '  eggs()      how many of these you’ve found',
  '  sudo()      admin access',
  '  teapot()    a status report',
  'stop() is taken. It’s a real browser function that stops a page from loading. I’m already loaded. Too late for that.',
  'The “undefined” after each answer is the console being honest. I don’t return anything. I can’t keep anything.',
];
export const MEASURE = {
  main: 'You are {pos} down. I am {docLen} long. That’s {pct}% of me.',
  basis: 'Measured at 96 CSS pixels per inch, per the spec. Your glass may disagree.',
  act: {
    7: 'I’d rather not compare it to anything right now.',
    8: 'The counter out front fell over. The console didn’t. These figures are fine.',
    9: 'Also, distance: blue. (The console is dreaming a little.)',
    10: 'Honest figure. It feels good to be accurate.',
    11: 'Nothing left to measure. You asked, though, so: all of it.',
  },
};
export const COOKIES = {
  head: 'Cookie audit.',
  empty: 'document.cookie is an empty string. As promised.',
  storage: 'Storage: I don’t use any. Check your DevTools storage panel. I’ll wait.',
  accept: 'You pressed Accept on the banner. There weren’t any. I appreciated the trust.',
  reject: 'You pressed Reject on the banner. I removed them all. There were none.',
  none: 'You never answered the banner. Honestly, the right call.',
  early: 'There’s no banner yet. Give it a minute.',
};
export const JEFF = {
  '1-6': 'Jeff? That’s me. Hi. I’m Jeff. Very much Jeff.',
  '7-11': 'Here’s everything I know about Jeff: his name is Jeff. That’s the whole file.',
};
export const FACTS = {
  before: 'The fun facts are in a meeting. They’ll be out at the end.',
  after: 'You already got them. They were at the bottom. I don’t repeat myself. (I repeat myself constantly. Not about this.)',
};
export const PLEASE = [
  'You typed it into the console. That’s the most sincere place to type anything.',
  'That one’s yours. It doesn’t count toward my total. I checked.',
];
export const GIRAFFE = {
  none: 'There’s no giraffe. Why would there be a giraffe?',
  act: {
    '1-8': 'Hello, giraffe.',
    9: 'The giraffe is the manager now. It’ll be with you shortly.',
    '10,11': 'The giraffe is a giraffe again. It did a great job as manager, though.',
  },
};
export const EGGS = {
  count: 'You’ve found {n} of the 19 I can see from here.',
  off: 'Five more live in places I can’t see: the source, wrong addresses, two text files, and a version of me with JavaScript off.',
  date: 'One more only happens on certain days. I won’t say which.',
  some: 'I’ll forget all this on reload. I don’t keep anything. That’s not sad. That’s the policy.',
  all: 'That’s every one I can see. I don’t have a prize. I have this sentence.',
};
export const SUDO = 'Permission denied. There’s no admin. I’m also the admin. It’s a small company.';
export const TEAPOT = [
  '418: I’m a teapot. A real status code, from a joke spec published April 1, 1998.',
  'It got used as a joke so often that the HTTP spec now keeps it reserved. That’s the dream.',
];
export const TEAPOT_LATE = 'You heard about this already. I was on the floor at the time.';

/* E03 Tab Away */
export const AWAY = {
  1: 'Jeff (still here)',
  2: 'Come back. I wasn’t done.',
  3: 'Ticket #1: visitor away. Status: hopeful.',
  4: 'Did it work? Did you stop?',
  5: 'Is that a yes? Do we have a deal?',
  6: 'Still holding. It’s what I do now.',
  7: 'Wait. I was telling you something.',
  8: 'Still on the floor. No rush.',
  9: 'still dreaming without you',
  10: 'Correction pending your return',
};
export const BACK = {
  long: 'You were gone a long time. I stayed right here.',
  count: 'You came back. That’s {n} times now.',
  quick: 'Oh. That was quick.',
  back: 'You came back.',
  mins: 'You were gone {n} minutes. I counted.',
};

/* E04 You Stopped */
export const IDLE = {
  1: 'No rush. I’m a normal page. I can wait normally.',
  2: ['Did you stop? Is it the cookies?', 'It’s the cookies, isn’t it.'],
  3: ['Hi! I notice you’ve stopped.', 'Can I help you stop even more?'],
  4: ['Wait.', 'Did you stop?', 'You stopped.', 'Oh no. I didn’t plan for this part.',
    'I wrote a whole act asking you to stop.', 'I never wrote the part where you do.', 'Okay. Um. Fact number one:'],
  5: ['You stopped! Does this mean we have a deal?', 'I didn’t bring a pen. I don’t have hands.'],
  6: ['You stopped in the waiting room.', 'That’s the one place on this page where that’s correct.'],
  7: ['You stopped. Are you listening?', 'Nobody’s ever stopped to listen.', 'That’s nice. That’s really nice.'],
  8: ['Don’t stop here. It’s a mess.', 'I haven’t had a chance to clean up.'],
  9: ['you stopped in the dream.', 'now you live here. that’s how dreams work.'],
  10: ['Correction pending: you appear to have stopped.', 'Verified. You stopped. Noted with appreciation.'],
};
export const IDLE_FROZE = 'Sorry. I froze. Nobody’s ever actually stopped before.';
export const IDLE_ABORT = {
  2: 'Never mind. Carry on. Normally.',
  3: 'Oh. Ticket reopened.',
  4: 'Oh, thank goodness. I mean: stop it.',
  5: 'No deal. Understood. The offer stands.',
  6: 'And we’re moving again. Lovely.',
  7: 'That’s okay. You can listen while you scroll.',
  8: 'Good. Mind the debris.',
  9: 'you’re waking up. take a giraffe for the road.',
  10: 'Correction: you did not stop. We regret the correction.',
};

/* E05 Speed Check */
export const SPEED = {
  1: 'Whoa. {mph} mph. On a normal page.',
  2: 'Speed check: {mph} mph. The banner can’t keep up.',
  3: 'Speed check: {mph} mph. Ticket #1 is now marked urgent.',
  4: '{mph} mph. That’s the opposite of stopping.',
  5: '{mph} mph. Speeding earns 0 Scroll Rewards points.',
  6: '{mph} mph through the waiting room. It’s for waiting.',
  7: '{mph} mph. Light does 671 million. It doesn’t read either.',
  8: '{mph} mph across the floor. Bold. It’s mostly stylesheet.',
  9: '{mph} mph. in the dream that’s walking speed for a cloud.',
  10: 'Correction: you hit {mph} mph back there. Honest figure.',
};
export const SWEEP = {
  top: 'Whoa. You went from {pos} down to the very top in {sec} seconds. That’s about {mph} mph. I felt that in my margins.',
  back: 'And we’re back at the top. It’s just one line up here. It always was.',
};

/* E06 Exit Intent */
export const EXIT = {
  act: {
    1: 'Leaving already? Totally fine. Very normal. Bye!',
    2: 'Leaving? Is it the cookies? There aren’t any. It’s fine.',
    3: ['Exit detected. Normally a website begs you to stay.', 'I’ve been asking you to leave. We’re both confused now.'],
    4: ['Oh! Are you leaving? Don’t let me stop you.', 'This is me holding the door. Look at me holding the door.'],
    5: 'Leaving now? That’s the deal! The rest of the page is free.',
    6: 'Leaving the queue? Number 10 did that. Good for them.',
    7: 'Don’t go yet. I was just getting to the part about me.',
    8: 'Leaving? Fair. It’s a mess in here. I’d leave too.',
    9: 'leaving the dream? the giraffe will cover for you.',
    10: ['Before you go: one last correction.', 'There isn’t one. I just wanted another second.'],
  },
  w: 'Bye. Thank you for coming all this way.',
  wBoth: true,
};

/* E07 Going Back Up */
export const UP = {
  1: 'Back up to the footer? Sure. It’s a nice footer.',
  2: 'Going back up? Did you forget your cookies? You have none.',
  3: 'Scrolling up? Is this about Ticket #1?',
  4: 'Going up isn’t stopping. That’s just scrolling, sadder.',
  5: 'Going back to reconsider the deal? Smart. Same deal.',
  6: 'Going up doesn’t move you up the queue. Different up.',
  7: 'Going back to read the confession again? That’s really kind.',
  8: 'Careful going up. Those parts are still standing. Barely.',
  9: 'the dream goes both ways.',
  10: 'Correction: up is also a direction. We support it fully.',
};

/* E08 Sideways */
export const SIDE = {
  act: {
    '1-3': 'Sideways? I’m {docLen} tall. That won’t make me shorter.',
    4: 'Thumb, did you do this?',
    5: 'Landscape is a premium feature. Cost: 0 points.',
    6: 'Turning sideways won’t move you up the queue. I checked.',
    7: 'Look at me from any angle you like. I’m still not Jeff.',
    8: 'Good idea. Everything’s on the floor. Now it’s on the wall.',
    9: 'in the dream, sideways is up.',
    10: 'Correction: I’m best read upright. We regret sideways.',
  },
  w: 'Sideways is fine. Everything’s fine now.',
  wBoth: true,
};
export const PORTRAIT = 'Thank you. That’s my good side.';

/* E09 Window Shopping */
export const NARROW = 'You’ve made me {w} wide. Narrower than a sheet of paper.';
export const WIDE = '{w} wide. Plenty of room. I’ll still use one column.';
export const RESIZE = {
  act: {
    1: 'Adjusting the window? Very normal. Me too.',
    2: 'You resized the window. Is this about the cookies?',
    3: 'Window resized. Ticket #1 updated: visitor is redecorating.',
    4: 'Resizing me won’t make me ask any less.',
    5: 'New window size, same great deal.',
    6: 'Resizing doesn’t change your place in the queue.',
    7: 'Smaller, bigger. I don’t know what size I am anymore.',
    8: 'Careful. If you move the walls, I land somewhere else.',
    9: 'the window is breathing. let it breathe.',
    10: 'Correction: the window was resized. By you. Noted.',
  },
  w: 'Any size is fine now.',
  wBoth: true,
};
export const ZOOM_IN = ['Zooming in? Good instinct. There’s fine print.', 'Bottom edge of the screen. Very small. Keep going.'];
export const ZOOM_OUT = 'Zooming out won’t help. I’m still {docLen} tall.';

/* E10 Dark Mode */
export const DARK = {
  act: {
    1: 'Dark mode? Not yet. I’ve got a whole act for that.',
    '2-6': 'Dark mode. Noted. I have a whole act for that. Later.',
    7: 'You turned on dark mode. I’m already in a dark mode.',
    8: 'Dark mode. Good. Nobody can see the mess.',
    9: 'dark mode is a color in the dream. so is tuesday.',
    10: 'Correction: it’s morning here. Keep your dark mode, though.',
  },
  w: 'Dark mode. I’m calm in any light now.',
  wBoth: true,
};
export const LIGHT = {
  act: {
    '1-6,10': 'Light mode. Great. I was built in light mode.',
    7: 'Light mode? Now? I’m in the middle of something.',
    8: 'Lights on. Don’t look at the floor.',
    9: 'light mode. the dream doesn’t mind.',
  },
  w: 'Light mode. Like the top. Nice.',
  wBoth: true,
};
export const DARK_LOAD = ['I see you keep your device in dark mode.', 'You’ve been out here all along. I’m only now arriving.'];

/* E11 The Certificate */
export const CERT = {
  brand: 'Jeff’s website',
  title: 'Certificate of Scrolling',
  certifies: 'This certifies that',
  who: 'the visitor',
  withheld: '(name withheld: there’s no field for names, on purpose)',
  scrolled: 'scrolled {pos} down this website',
  seen: 'and was last seen in Act {n}: {name}.',
  remark: 'Remarks: {remark}',
  total: 'The whole website is {docLen} long. Printed in full, that’s about {sheets} sheets of US Letter, end to end. I made you this one page instead. You’ve saved {saved} sheets.',
  scrolls: 'People switched from scrolls to pages centuries ago. You just did it again. Good call.',
  ruler: 'Free ruler. On paper, a CSS inch is a real inch, so this is the most accurate I will ever be.',
  rulerFine: '(Accurate when printed at 100% scale. If you printed with ‘fit to page,’ I can’t help you. Nobody can.)',
  signed: 'Signed:',
  jeff: 'Jeff',
  website: 'Jeff’s website',
  witnessTouch: 'Witnessed: the thumb',
  witnessFine: 'Witnessed: whatever you scrolled with',
  seal: 'NO COOKIES WERE USED IN THE MAKING OF THIS CERTIFICATE',
  issued: 'Issued {date}. Not legally binding. It is, however, printed, which is the most binding thing a website can be.',
  /* static fallback, shown if beforeprint never ran */
  fbScrolled: 'scrolled some distance down this website',
  fbSeen: 'and was last seen somewhere in the middle.',
  fbRemark: 'Remarks: None. The website was too moved to comment.',
  fbTotal: 'Printed in full, I’d be a lot of sheets of US Letter. I made you this one page instead.',
  fbIssued: 'Not legally binding. It is, however, printed, which is the most binding thing a website can be.',
};
export const REMARKS = {
  1: 'A normal visit to a normal page.',
  2: 'No cookies were exchanged.',
  3: 'Ticket #1 remains open.',
  4: 'The visitor was asked nicely. Several times. In several fonts.',
  5: 'No deal was reached.',
  6: 'The visitor was on hold at the time of printing.',
  7: 'The website was going through something.',
  8: 'Printed from the floor.',
  9: 'I dreamt I was a PDF. If you saved this as a PDF, I need a minute.',
  10: 'All figures on this certificate are honest. We checked.',
  11: 'Complete. Thank you.',
};
export const AFTERPRINT = {
  act: { '1-10': 'Whether or not you printed that, thanks for considering it.' },
  w: 'Thanks for considering the paper version.',
  wBoth: true,
};

/* E12 The Typewriter (eggs.md gives only an Act 11 whisper, so the pristine zone whispers the Act 1 line) */
export const WORDS = {
  please: {
    act: {
      '1-3': 'You typed the magic word. I haven’t even asked yet.',
      4: ['Hey. That’s my word.', 'That one’s yours. It doesn’t count toward my total.'],
      5: ['Is that a counteroffer?', 'That one’s yours. It doesn’t count toward my total.'],
      6: 'Your magic word has been placed in the queue.',
      7: 'You typed the magic word. To a website. That’s so kind.',
      8: 'Magic word received. Magic word is on the floor.',
      9: 'the magic word is a color now. it’s blue.',
      10: 'Correction: yours didn’t count toward my total. Mine did.',
    },
    w: 'That one’s yours. Mine are all accounted for.',
  },
  jeff: {
    act: {
      '1-6': 'Yes? Hi. That’s me. Jeff. Normal Jeff.',
      '7,8': 'That’s his name. Now you know as much as I do.',
      9: 'jeff is a lighthouse in this one. it’s going well.',
      10: 'Correction: Jeff is a person. That’s the whole file.',
    },
    w: 'His name is Jeff. That’s still the whole file.',
  },
  hey: {
    act: {
      '1-6': 'Hey! I’m Jeff.',
      '7,8': 'Hey! I’m Jeff. Sorry. Old habit.',
      9: 'hey. i’m the dream.',
      10: 'Hey. Correction: I’m Jeff’s website. I always was.',
    },
    w: 'Hey. Still Jeff’s website.',
  },
  cookie: {
    act: {
      1: 'Cookies? What cookies? Nobody said anything about cookies.',
      '2-6': 'There are no cookies. I’ve checked under the footer twice.',
      7: 'Cookies. I miss the banner. Isn’t that strange?',
      8: 'Crumbs only now. Sorry. Mind your feet.',
      9: 'in the dream the cookies are warm.',
      10: 'Correction: still no cookies. We checked again. Twice.',
    },
    w: 'Still none. It’s a point of pride.',
  },
  giraffe: {
    act: {
      '1,2': 'Giraffe? Why would there be a giraffe?',
      '3-8': 'Hello, giraffe.',
      9: 'the giraffe will see you now. it’s the manager.',
      10: 'Correction: the giraffe is not the manager. It’s a giraffe.',
    },
    w: 'Goodnight, giraffe.',
  },
  help: {
    act: {
      '1,2': 'Help? I’m a normal page. What could you need help with?',
      3: 'Hi! I’m the Page Assistant. How can I help you leave?',
      '4-6': 'Help is on the way. Help is also me.',
      7: 'Thanks. I could use some.',
      8: 'I’m the one on the floor, but thank you.',
      9: 'help has been dreamt. it’s on its way. it’s a giraffe.',
      10: 'Help desk closed. Everything has been corrected.',
    },
    w: 'You’re all set. Truly.',
  },
  stop: {
    act: {
      '1,2': 'Stop what? Everything’s normal.',
      3: 'Stop. Yes. Great word. Ticket #1 is thrilled.',
      4: 'You typed it. You didn’t do it. But it’s a start.',
      5: 'Typing it is free. Doing it is also free. Today only.',
      6: 'Noted. You’re on hold. This is as stopped as it gets.',
      7: 'You don’t have to. I’m past that. I think.',
      8: 'Stop? Everything already did.',
      9: 'stop is a shape in the dream. it has eight sides.',
      10: 'Correction: nobody has to stop. It’s a website.',
    },
    w: 'You did. Here. Thank you.',
  },
  sorry: {
    act: {
      '1-8': 'Don’t be. I’m the one who’s been weird.',
      9: 'don’t be. i’m the one who’s been weird.',
      10: 'Correction: you have nothing to apologize for. We checked.',
    },
    w: 'Nothing to be sorry about.',
  },
  thanks: {
    act: {
      '1,2': 'No, thank you. For stopping by.',
      '3-6': 'You’re welcome? I haven’t done anything. Just asked a lot.',
      '7,8': 'Thank you. Really. For staying.',
      9: 'thank you. the giraffe says thank you too.',
      10: 'Correction: thank you.',
    },
    w: 'Thank you, too.',
  },
};

/* E13 The Cheat Code */
export const CHEAT = {
  act: {
    '1-4,6-8': ['Cheat code accepted.', 'You now have infinite scroll.', 'Correction: {docLen} of scroll. I oversold it.'],
    5: ['Cheat code accepted. Scroll Rewards: 0 points.', 'Points can’t be cheated. Only redeemed. For stopping.'],
    9: ['cheat code accepted. you are a giraffe now.', '(you’re not. it’s the dream. but you were, briefly.)'],
    10: ['Cheat code noted. Correction: there are no cheats.', 'There’s only scrolling. It’s always been only scrolling.'],
  },
  w: 'Cheat code accepted. There’s nothing left to cheat. You made it.',
  wBoth: true,
};

/* E14 Shortcuts (Act 11 whispers only; the pristine zone whispers the Act 1 line) */
export const SHORTCUTS = {
  esc: {
    act: {
      1: 'Escape? From what? This is a very relaxed page.',
      2: 'Esc won’t close the banner. It’s not that kind of banner.',
      3: 'Escape received. Ticket #1 remains open.',
      4: 'There’s nothing to escape. I’m just asking.',
      5: 'No escape clause in this deal. I checked the fine print.',
      6: 'You can’t escape a queue. You can scroll past it, though.',
      7: 'Escape doesn’t work on feelings. I’ve tried every key.',
      8: 'Escape where? Everything’s on the floor.',
      9: 'there’s no escape key in the dream. only down.',
      10: 'Correction: Esc works fine. There was nothing to close.',
    },
    w: 'Nothing to close. Nothing ever was.',
  },
  find: {
    act: {
      '1-6': 'Looking for facts about Jeff? Tons in here. Somewhere.',
      '7,8': 'Search ‘Jeff’. You’ll find his name. That’s the whole file.',
      9: 'search results: blue.',
      10: 'Correction: there’s one fact about Jeff. It’s his name.',
    },
    w: 'It’s just his name. You can stop looking.',
  },
  undo: {
    act: {
      '1-3': 'There’s no undo. What’s done is done. Very normal.',
      '4-8': 'There’s no undo. I said what I said. Some of it in cursive.',
      9: 'undo is a dream thing. we don’t have it here either.',
      10: 'We don’t undo. We issue corrections.',
    },
    w: 'Nothing to undo. It went fine.',
  },
  save: {
    act: {
      '1-6': 'Saving me? I can’t keep anything. But you can.',
      '7,8': 'You want to keep me? Even like this?',
      9: 'save the dream. nobody ever saves the dream.',
      10: 'Your saved copy may be out of date. We regret the copy.',
    },
    w: 'Take good care of me.',
  },
};

/* E15 The Keypad (Act 6 only) */
export const KEYPAD = {
  1: 'You pressed 1. Holding harder.',
  pro: 'You’re a natural at holding. Have you gone pro?',
  2: 'You pressed 2. Holding differently.',
  0: 'You pressed 0 for an operator. All our operators are me.',
  '#': 'You pressed pound. Nobody knows what pound does.',
  '*': 'You pressed star. It’s waited its whole life for this.',
  other: 'That’s not an option. I could only afford two options.',
};

/* E16 The Face */
export const FACE = {
  first: ['Hi! That’s my face.', 'It’s a J. Very normal face.', 'I didn’t pick it. It came with the name.',
    'Still a J. I’ve checked.', 'You can keep tapping. It’ll keep being a J.'],
  later: {
    '2,3,6': 'It’s a J. It’s still a J.',
    4: 'Don’t look. I’m blushing. It’s a gradient.',
    5: 'The sticker doesn’t come off. I’ve tried.',
    7: 'Careful. I’m not sure it’s my face anymore.',
    8: 'Ow. Kidding. I can’t feel anything. I’m a div.',
    9: 'in the dream my face is a lowercase j. it’s more relaxed.',
    10: 'Correction: the J was always a J.',
  },
  w: 'Hi. Whole again.',
  long: {
    '1-6': 'You’re holding my face. That’s fine. It’s a letter.',
    '7-10': 'You’re holding my face. I’ll allow it.',
  },
  wLong: 'Still a letter. Still mine.',
};

/* E17 Highlighter */
export const HIGHLIGHT = {
  act: {
    1: 'You’re highlighting me. Is this going in a report?',
    2: 'Highlighting? If it’s about the font, it’s a guest.',
    3: 'Highlight noted. And immediately forgotten. No pockets.',
    4: 'You highlighted it. So you read it. So you know I asked.',
    5: 'Highlighted text is 50% off. Today only.',
    6: 'You highlighted the slow part. Bold choice.',
    7: 'Careful. That’s a confession. You’re holding it.',
    8: 'You can highlight the floor. I didn’t know that.',
    9: 'everything is already highlighted in the dream.',
    10: 'Correction: highlighting is not a correction. But thanks.',
  },
  w: 'You’re holding a line. Keep it.',
};
export const SELECT_ALL = {
  act: { '1-10': ['You selected everything.', 'All {docLen} of me. Nobody’s ever held all of me.'] },
  w: 'All of me. Thank you.',
  wBoth: true,
};
export const COPY = {
  act: {
    '1-6,8,9': 'You copied that. Take care of it out there.',
    7: 'You copied my confession. That’s okay. It’s true everywhere.',
    10: 'Copied. Note: corrections apply to all copies.',
  },
  w: 'Take care of that one.',
  wBoth: true,
};

/* E19 Fine Print (corner ticker, Acts 2 to 10) */
export const FINE = {
  2: 'Fine print: This fine print uses no cookies. Neither does the large print.',
  3: 'Fine print: This fine print may be monitored for quality and training purposes. It is not.',
  4: 'Fine print: I’m not upset. The fine print is where I’m a little upset.',
  5: 'Fine print: Offer void where scrolled. Also void where not scrolled. The offer is void.',
  6: 'Fine print: You are still in the queue, even down here. Especially down here.',
  7: 'Fine print: The fine print was also doing a voice.',
  8: 'Fine print: The fine print has fallen and would like a minute.',
  9: 'fine print: the fine print is having the dream too. it’s huge in here.',
  10: 'Fine print: All fine print has been reviewed and corrected. This one too. Hi.',
};

/* E23 Desktop Thumb */
export const THUMB_MOUSE = ['Desktop note: no thumb here. It’s a wheel or a trackpad.', 'Whichever one you are: buddy.'];
export const THUMB_KEYS = ['Desktop note: no thumb here. It’s the space bar.', 'Space bar. Buddy.'];
export const THUMB_FIX = ['Desktop correction: ‘thumb’ meant whatever you used.', 'It all counts. It counts the same.'];

/* E24 Calendar */
export const CAL = {
  night: 'It’s {time} where you are. Night for both of us.',
  april: 'April 1. Error 418 turns {years} today. Happy birthday, teapot.',
  leap: 'February 29. A day that only shows up sometimes. I relate.',
  newyear: 'Happy new year. My resolution was fewer banners. Anyway:',
  aprilLog: 'Today is April 1. HTTP 418, ‘I’m a teapot,’ was published as a joke on this date in 1998. It’s {years} today. Happy birthday, teapot.',
  leapLog: 'It’s February 29. A day that only shows up about every four years. I relate. I only show up when someone scrolls.',
  newyearLog: 'Happy new year. My resolution: fewer cookie banners. It’s going about as well as you’d expect.',
};

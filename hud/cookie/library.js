/**
 * hud/cookie/library.js : every HUD banner string (docs/copy/cookie-library.md, final; Writer A).
 * The HUD owns CB-01, CB-02, CB-02x, CB-05, CB-08, CB-10 and CB-14. In-act copies (CB-03, CB-04,
 * CB-05b, CB-06, CB-11, CB-12, CB-13) are built by their acts with the shared .u-consent component.
 * The banner never says the word the please ledger counts. {n}: receipt number (#0001), {b}: balance.
 * act: the act whose cookie:say may show the entry (jump safety; see module.js).
 */
export const LIB = {
  'CB-01': {
    act: 2, look: 'slam', body: 'This site uses cookies.', fine: 'By continuing to scroll, you agree that you are scrolling.',
    version: 'v1.0', again: 'This site uses cookies. (We’ve met.)',
    accept: { body: 'Great. There aren’t any. But I appreciate the trust.', fine: 'Consent receipt #{n} issued. A small ceremony was held in your honor. This sentence was the ceremony.' },
    reject: { body: 'Understood. I’ve removed all the cookies. There were none. There are now fewer than none.', fine1: 'Cookie balance: −1. We owe you one.', fine: 'Cookie balance: −{b}. We owe you {b}.' },
    what: { body: 'A little note a website leaves in your browser. I don’t leave any. I’m not that kind of website.', fine: 'To check, type document.cookie into your browser’s console. You’ll get empty quotes. That’s my whole collection.' },
    manage: { body: 'Your preferences are managing themselves. You’ll see.' },
    away: { body: 'Sorry. I didn’t have anywhere to go.', fine: 'This banner can’t be closed. Only briefly sent away.' },
    buttons: { accept: 'Accept', reject: 'Reject', what: 'What’s a cookie?', manage: 'Manage preferences', change: 'Change my mind' },
  },
  'CB-02': {
    act: 2, look: 'follow', body: 'Still uses cookies.', version: 'v1.1',
    fineBy: {
      null: 'You didn’t answer. I’ve decided that’s a good sign.',
      accept: 'You said yes. Just checking you meant it.',
      reject: 'You said no. Just checking you meant it.',
    },
    accept: { body: 'Still noted.', fine: 'Consent receipt #{n} issued. Same ceremony as before.' },
    reject: { body: 'Still noted.', fine: 'Cookie balance: −{b}. We still owe you.' },
    away: { body: 'Sorry. Still nowhere to go.' },
    buttons: { accept: 'Still accept', reject: 'Still reject' },
  },
  'CB-02x': { act: 2, look: 'exit', body: 'I’ll be around.' },
  'CB-05': {
    act: 2, look: 'follow', body: 'We’ve updated our cookie policy. Nothing changed. We just like to keep in touch.',
    fine: 'Effective now. Retroactive to before you got here.', version: 'v2.0',
    changed: { body: 'The version number. It’s 2.0 now. It looks great.' },
    gotit: { body: 'Thanks. I’ll update it again soon, just to hear from you.' },
    away: { body: 'Sorry. Still nowhere to go.' },
    buttons: { changed: 'What changed?', gotit: 'Got it' },
  },
  'CB-08': {
    act: 5, look: 'sale', sticker: '0% OFF', body: 'Accept all cookies and save 0%.',
    fine: 'Offer valid while supplies last. Supplies: none. Void where cookies are prohibited, and also everywhere else.',
    version: 'v2.3 SALE',
    done: { body: 'Congratulations! You saved 0%. That’s 0% more than before.' },
    acceptFine: 'Consent receipt #{n} issued. Savings: 0%.',
    rejectFine: 'Cookie balance: −{b}. Savings: 0%.',
    buttons: { accept: 'Accept and save', reject: 'Reject and save' },
  },
  'CB-10': {
    act: 7, look: 'night', body: 'This site uses cookies?', fine: 'Terms and conditions: unclear at this time.', version: 'v?',
    done: { body: 'Thank you. I don’t know what you agreed to either.' },
    buttons: { accept: 'Accept', reject: 'Reject' },
  },
  'CB-14': {
    act: 11, look: 'final', body: 'This site.',
    buttons: { accept: 'Accept', accepted: 'Accepted' }, title: 'I’ve got this one.',
  },
};

export const REGION_LABEL = 'Cookie banner';
export const CLOSE_LABEL = 'Close banner';

/** Receipts: four digits (#0001). Balances: the true minus sign lives in the strings above. */
export const receipt = (n) => String(n).padStart(4, '0');

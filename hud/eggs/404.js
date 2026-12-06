/**
 * hud/eggs/404.js · E20. Fills in the 404 page's path and its path line (docs/copy/eggs.md, E20).
 * Reads location.pathname only. Writes with textContent only. No storage, no requests, no logging.
 */
const LINES = [
  [['fun-facts', 'facts', 'funfacts', 'fun-fact'], 'The fun facts are in a meeting. They’ll be out at the end of the main page.'],
  [['cookies', 'cookie', 'cookie-policy'], 'There are no cookies. There’s no policy. There’s barely a page.'],
  [['privacy', 'privacy-policy'], 'There’s no privacy policy page. I don’t collect anything, so it would just be a very short page saying that. This is that page now.'],
  [['about', 'about-me', 'bio'], 'The About section is on the main page. It says ‘More coming soon.’ It’s been coming for a while.'],
  [['contact', 'email', 'mail'], 'There’s no contact form. There’s nowhere to type anything. I can’t keep anything. I don’t have pockets.'],
  [['admin', 'login', 'wp-admin', 'wp-login', 'dashboard'], 'There’s no admin. There’s no login. I’m also the admin. It’s a small company.'],
  [['jeff'], 'Jeff isn’t a page. Jeff is a person. I’m the page. We’ve been over this. (If we haven’t, scroll down the main page. We will.)'],
  [['resume', 'cv'], 'That would be biography. I don’t do biography. I know one thing about Jeff, and it’s on the main page.'],
  [['blog', 'posts', 'news'], 'There’s no blog. Everything I have to say is on one page. It’s a lot.'],
  [['bottom', 'end', 'the-bottom'], 'There’s no shortcut to the bottom. It’s at the bottom. That’s the arrangement.'],
  [['top'], 'The top is at the top. It’s the nicest part. It’s one line.'],
  [['home'], 'Home is at the top. The link is right below.'],
  [['below-the-footer'], 'Nice try. Below the footer is a place, not a page. You have to scroll there like everyone else.'],
  [['secret', 'secrets', 'easter-egg', 'easter-eggs', 'eggs'], 'You’re looking for secrets. Good instinct. Wrong address. They’re all on the main page, hiding.'],
  [['giraffe'], 'The giraffe isn’t available. The giraffe is the manager now.'],
  [['moon'], 'You can’t get to the Moon from here. We’ve been over this. We regret the Moon.'],
  [['teapot', '418'], 'Wrong error. This is a 404. The teapot is a 418. Different department.'],
  [['soup'], 'We have no information about Jeff’s soup content.'],
  [['thumb'], 'The thumb is resting. It earned it.'],
  [['404'], 'You went looking for the 404 page on purpose. Respect. Here it is. It’s me.'],
];
const DEFAULT = 'That page doesn’t exist. Most pages don’t. It’s a big internet, and I’m only one very long page of it.';

function decode(s) {
  try { return decodeURIComponent(s); } catch (e) { return s; }
}

const asked = document.getElementById('asked');
const lineEl = document.getElementById('line');
if (asked && lineEl) {
  const raw = decode(location.pathname || '/');
  const key = raw.toLowerCase().replace(/^\/+|\/+$/g, '').replace(/\.(html?|php)$/, '');
  const shown = raw.length > 40 ? raw.slice(0, 40) + ' (it goes on)' : raw;
  const code = document.createElement('code');
  code.textContent = shown;
  asked.textContent = 'You asked for ';
  asked.append(code, '.');
  const hit = LINES.find(([keys]) => keys.includes(key));
  lineEl.textContent = hit ? hit[1] : DEFAULT;
}

/* =====================================================
   Phish Drill – URL safety checker
   -----------------------------------------------------
   Runs ONLY in the browser. Nothing is sent anywhere and the
   link is never opened. It looks for common warning signs
   (heuristics), so it can be wrong. It can't prove a link is safe.

   To tweak it, edit the lists below or the points in checkUrl().
   ===================================================== */

/* Words scammers love to put in addresses */
const BAD_WORDS = ['login', 'signin', 'verify', 'secure', 'update', 'account',
                   'kyc', 'wallet', 'bonus', 'prize', 'reward', 'refund', 'password', 'otp'];

/* Cheap domain endings often used for throwaway scam sites */
const RISKY_TLDS = ['xyz', 'top', 'icu', 'click', 'link', 'live', 'work', 'zip',
                    'mov', 'cam', 'rest', 'gq', 'tk', 'ml', 'cf', 'ga', 'buzz', 'sbs'];

/* Link shorteners hide the real destination */
const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'ow.ly',
                    'cutt.ly', 'rb.gy', 'shorturl.at', 'tiny.cc'];

/* Brands that are often faked: [brand name, real domain] */
const BRANDS = [
  ['paypal', 'paypal.com'], ['google', 'google.com'], ['amazon', 'amazon.com'],
  ['microsoft', 'microsoft.com'], ['apple', 'apple.com'], ['facebook', 'facebook.com'],
  ['instagram', 'instagram.com'], ['netflix', 'netflix.com'], ['whatsapp', 'whatsapp.com'],
  ['paytm', 'paytm.com'], ['phonepe', 'phonepe.com'], ['flipkart', 'flipkart.com'],
  ['sbi', 'sbi.co.in'], ['hdfcbank', 'hdfcbank.com'], ['icicibank', 'icicibank.com']
];

/* Files that can run code on your computer */
const BAD_FILES = ['exe', 'scr', 'bat', 'cmd', 'msi', 'apk', 'js', 'vbs', 'jar', 'zip', 'rar', 'html'];

/* Turns look-alike characters back into letters: paypa1 -> paypal */
function undisguise(text) {
  return text.toLowerCase()
    .replace(/0/g, 'o').replace(/1/g, 'l').replace(/3/g, 'e')
    .replace(/5/g, 's').replace(/rn/g, 'm').replace(/vv/g, 'w');
}

/* Returns the last two parts of a host (a simple "main domain").
   Good enough for a teaching tool; it doesn't know every .co.in style ending. */
function mainDomain(host) {
  const parts = host.split('.');
  const twoPartEndings = ['co.in', 'co.uk', 'com.au', 'org.in', 'gov.in', 'ac.in', 'net.in'];
  const lastTwo = parts.slice(-2).join('.');
  if (twoPartEndings.indexOf(lastTwo) >= 0) return parts.slice(-3).join('.');
  return lastTwo;
}

/* Main function. Returns { level, label, found: [ {pts, text} ], host } */
function checkUrl(raw) {
  let text = raw.trim();
  if (!text) return null;

  // people often paste links without http://, so add it just for parsing
  const hadScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(text);
  let url;
  try {
    url = new URL(hadScheme ? text : 'http://' + text);
  } catch (err) {
    return { error: 'That doesn’t look like a valid web address. Try something like https://example.com/page' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { error: 'Only http and https links can be checked.' };
  }

  const host = url.hostname.toLowerCase();
  const found = [];
  const flag = (pts, msg) => found.push({ pts: pts, text: msg });
  const good = [];

  // 1. Encryption
  if (hadScheme && url.protocol === 'http:') {
    flag(2, 'It uses plain http, not https, so the connection isn’t encrypted. (https alone doesn’t make a site safe, though.)');
  } else if (url.protocol === 'https:') {
    good.push('It uses https. That’s normal, but scammers use it too, so it proves nothing on its own.');
  }

  // 2. IP address instead of a name
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.indexOf(':') >= 0;
  if (isIp) flag(4, 'The address is a bare IP number, not a normal website name. Real services almost never do this.');

  // 3. Hidden login trick:  https://mybank.com@evil.com
  if (url.username || url.password || /^[a-z]+:\/\/[^/]*@/i.test(text)) {
    flag(5, 'It contains an “@” before the real host. Everything before the @ is ignored, which is a classic disguise.');
  }

  // 4. Punycode / look-alike letters from other alphabets
  if (host.indexOf('xn--') >= 0) {
    flag(4, 'It uses “xn--” encoding, which can hide look-alike letters from other alphabets.');
  }

  // 5. Shorteners
  if (SHORTENERS.indexOf(host) >= 0) {
    flag(3, 'It’s a link shortener, so you can’t see where it really goes.');
  }

  // 6. Risky ending
  const tld = host.split('.').pop();
  if (!isIp && RISKY_TLDS.indexOf(tld) >= 0) {
    flag(2, 'The “.' + tld + '” ending is cheap and very common on scam sites.');
  }

  // 7. Too many subdomains
  const dots = host.split('.').length - 1;
  if (!isIp && dots >= 4) {
    flag(2, 'It has lots of dots/subdomains, a trick to push the real domain out of sight.');
  }

  // 8. Lots of hyphens
  const hyphens = (host.match(/-/g) || []).length;
  if (hyphens >= 2) flag(2, 'The domain has several hyphens (like “my-bank-secure-login”), which is typical of fake sites.');

  // 9. Digits mixed into the name
  const main = mainDomain(host);
  const name = main.split('.')[0];
  if (!isIp && /[a-z]/.test(name) && /\d/.test(name) && name.length > 4) {
    flag(1, 'The domain name mixes letters and numbers, which is sometimes used to imitate a real name.');
  }

  // 10. Pretending to be a known brand
  if (!isIp) {
    const disguised = undisguise(host);
    for (let i = 0; i < BRANDS.length; i++) {
      const brand = BRANDS[i][0];
      const realDomain = BRANDS[i][1];
      const isReal = main === realDomain || host.endsWith('.' + realDomain);
      if (isReal) { good.push('The domain is the real ' + realDomain + '.'); break; }
      if (disguised.indexOf(brand) >= 0) {
        flag(5, 'It mentions “' + brand + '” but isn’t on ' + realDomain + '. The real domain is only what comes right before the ending: ' + main + '.');
        break;
      }
    }
  }

  // 11. Pressure / secret words in the host or path
  const where = (host + url.pathname).toLowerCase();
  const hits = BAD_WORDS.filter(w => where.indexOf(w) >= 0);
  if (hits.length) {
    flag(Math.min(hits.length, 3), 'It contains words often used to lure you: ' + hits.slice(0, 4).join(', ') + '.');
  }

  // 12. Risky file download
  const fileMatch = url.pathname.toLowerCase().match(/\.([a-z0-9]+)$/);
  if (fileMatch && BAD_FILES.indexOf(fileMatch[1]) >= 0) {
    flag(3, 'It points straight to a “.' + fileMatch[1] + '” file, which could install malware.');
  }

  // 13. Odd port
  if (url.port && url.port !== '80' && url.port !== '443') {
    flag(2, 'It uses an unusual port number (' + url.port + ').');
  }

  // 14. Very long
  if (text.length > 100) flag(1, 'It’s very long, which can hide the part that matters.');

  // 15. Redirect hidden inside the link
  if (/[?&](url|redirect|next|goto|continue|dest)=https?/i.test(url.search)) {
    flag(2, 'It has another web address hidden inside it, which may bounce you to a different site.');
  }

  const total = found.reduce((sum, f) => sum + f.pts, 0);
  let level, label;
  if (total >= 6)      { level = 'bad';  label = 'Likely phishing. Don’t open it.'; }
  else if (total >= 2) { level = 'warn'; label = 'Suspicious. Be careful.'; }
  else                 { level = 'ok';   label = 'No obvious warning signs.'; }

  return { level: level, label: label, found: found, good: good, host: host, main: main, isIp: isIp };
}


/* ---------- Page wiring ---------- */
(function setupUrlChecker() {
  const form = document.getElementById('urlForm');
  if (!form) return;
  const input = document.getElementById('urlInput');
  const out = document.getElementById('urlResult');

  function add(parent, tag, text, className) {
    const el = document.createElement(tag);
    el.textContent = text;            // textContent keeps pasted text from running as HTML
    if (className) el.className = className;
    parent.appendChild(el);
    return el;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    out.textContent = '';
    const result = checkUrl(input.value);
    if (!result) { input.focus(); return; }

    const box = document.createElement('div');
    out.appendChild(box);

    if (result.error) {
      box.className = 'uc-box warn';
      add(box, 'p', result.error);
      return;
    }

    box.className = 'uc-box ' + result.level;
    add(box, 'h3', result.label);
    const host = add(box, 'p', 'Real site: ', 'uc-host');
    add(host, 'b', result.isIp ? result.host : result.main);

    if (result.found.length) {
      add(box, 'h4', 'Warning signs');
      const list = add(box, 'ul');
      result.found.forEach(f => add(list, 'li', f.text));
    }
    if (result.good.length) {
      add(box, 'h4', 'Good signs');
      const list = add(box, 'ul');
      result.good.forEach(g => add(list, 'li', g));
    }
    add(box, 'p', 'This is only a quick check of the address itself. When in doubt, don’t click: open the app or type the site’s address yourself.', 'uc-note');
  });
})();
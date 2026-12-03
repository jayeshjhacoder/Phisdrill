# 🎣 Phish Drill – Phishing Awareness Simulator

**Spot the phish before it spots you.**
Phish Drill is a small, browser-based game that teaches people how to recognise phishing emails and suspicious links. Players open simulated emails, check the sender and hover over links, then decide: **phishing or safe?** Correct answers earn coins and XP, unlock badges and raise your level.

Everything is made up. There are no real login pages, no data is collected, and no link in the app works.

**Live demo:** _add your GitHub Pages link here_ (e.g. `https://<your-username>.github.io/<repo-name>/`)

---

## ✨ Features

### 📧 Phishing simulator
- **Rounds of 6 emails** dealt from a bank of **15** (7 phishing, 8 legitimate).
- Each round has **2–4 phishing emails**, is never a perfect alternating pattern, and never has three of the same kind in a row, so it can't be guessed.
- Emails you've already seen are avoided until the pool runs out.
- Hover over links to see where they *really* go, just like a real inbox.
- After each answer you get **three short reasons** explaining why the email was phishing or safe.
- Scenarios cover fake invoices, "boss needs gift cards" scams, hacked friends, KYC/bank threats, fake scholarships, job-fee scams and fake security alerts.

### 🎮 Game progression
- **Coins** and **XP** saved in your browser (`localStorage`), so progress is still there next visit.
- **Levels:** Rookie → Spotter (60 XP) → Detective (150 XP) → Guardian (300 XP).
- **Badges:**

  | Badge | How to earn it |
  |---|---|
  | 🎣 First Catch | Get your first answer right |
  | 🔥 Hot Streak | 3 right answers in a row |
  | 🏆 Perfect Round | Answer every email correctly |
  | 🪙 Coin Collector | Collect 50 coins |
  | 🕵️ Detective | Reach the Detective level |

- Sound effects (made with the Web Audio API, no audio files), confetti and toast messages.

### 🔗 URL safety checker
Paste any link and get a verdict (**OK / Suspicious / Likely phishing**) with an explanation. It runs **only in your browser**: the link is never opened and nothing is sent or saved.

It looks for 15 warning signs, including:
- Plain `http` instead of `https`
- A bare IP address instead of a domain name
- An `@` in the address (e.g. `mybank.com@evil.com`)
- `xn--` punycode / look-alike letters
- Link shorteners (bit.ly, tinyurl, …)
- Cheap, scam-heavy endings (`.xyz`, `.top`, `.icu`, …)
- Too many subdomains or hyphens
- Brand impersonation (e.g. `paypa1-login.com`) with look-alike character detection
- Lure words such as `verify`, `kyc`, `otp`, `refund`
- Direct downloads of risky files (`.exe`, `.apk`, `.zip`, …)
- Unusual ports, very long links, and hidden redirects

> ⚠️ This is a heuristic teaching tool. It can be wrong and cannot prove a link is safe.

### 🚩 Red-flags guide
A quick reference of the five checks to make every time: sender address, pressure to act fast, mismatched links, requests for secrets, and odd attachments.

---

## 🛠️ Tech stack

- **HTML5, CSS3 and vanilla JavaScript.** No frameworks, no build step, no dependencies.
- Inline **SVG** illustration.
- Google Fonts: *Bricolage Grotesque* and *IBM Plex Sans*.
- Responsive layout with a `max-width: 820px` breakpoint and `prefers-reduced-motion` support.

## 📁 Project structure

```
phish-drill/
├── index.html     # Page structure, hero illustration, red-flags section
├── style.css      # All styling (responsive, reduced-motion aware)
├── app.js         # Simulator: game state, XP, levels, badges, sound, UI
├── emails.js      # The practice emails (add your own here)
├── urlcheck.js    # URL safety checker logic + page wiring
└── README.md
```

`emails.js` must load before `app.js`, because `app.js` reads the `EMAILS` list.

## 🚀 Run it locally

No install needed.

1. Clone the repo:
   ```bash
   git clone https://github.com/<your-username>/<repo-name>.git
   cd <repo-name>
   ```
2. Open `index.html` in any modern browser.

Optionally, serve it with a local server:
```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## 🌐 Deploy with GitHub Pages

1. Push the files to your repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Your site will be live at `https://<your-username>.github.io/<repo-name>/` within a minute or two.

## ✏️ Customise it

**Add a new practice email.** Copy an object in `emails.js` and edit it:

```js
{
  from: "Sender display name",
  addr: "real@sender-address.com",   // where the clues are
  subj: "Subject line",
  body: "Email text\n",
  link: "Link text",                 // "" if no link
  href: "http://where-it-really-goes.com",
  phish: true,                       // true = phishing, false = safe
  why: ["Reason 1", "Reason 2", "Reason 3"]
}
```

**Tune the URL checker.** Edit the lists at the top of `urlcheck.js` (`BAD_WORDS`, `RISKY_TLDS`, `SHORTENERS`, `BRANDS`, `BAD_FILES`) or the point values inside `checkUrl()`. A total of 6+ points is "likely phishing" and 2+ is "suspicious".

**Change levels and badges.** Edit the `LEVELS` and `BADGES` objects at the top of `app.js`.

## 🔒 Privacy

- No accounts, no analytics, no network requests apart from loading Google Fonts.
- Only your coins, XP and badges are stored, locally in your browser. Clear your site data to reset them.
- Pasted URLs are never opened, sent or saved.

## ⚠️ Disclaimer

Phish Drill is an educational simulator. All senders, brands and scenarios are fictional. If you receive a suspicious email in real life, don't click anything: report it to your IT team and delete it.

## 🤝 Contributing

Ideas and new practice emails are welcome. Open an issue or a pull request.

## 📄 License

_Add a license of your choice (e.g. MIT) and a `LICENSE` file._

---

Made with ☕ by **<your name>**



https://frolicking-croquembouche-c6e522.netlify.app/   :- Here is our website

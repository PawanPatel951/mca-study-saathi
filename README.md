# MCA Study Saathi
Plain HTML, CSS and JavaScript. No React, no npm dependencies, no database needed.

## 1. Start studying immediately (no AI setup)
1. Extract this ZIP.
2. Open the folder and double-click **public/index.html** in Chrome or Edge.
3. Choose a subject, question, and **Answer सुनें**.
4. Use Voice settings to choose Hindi voice, slow speed, repeat 2 or 3 times, or auto-next. Voice availability and pronunciation depend on the phone/computer and its installed/browser voices. Choose an actual Hindi voice if available. Code/formula diagrams are on screen; the tutor reads prose and comparison tables rather than attempting to pronounce every code symbol.
5. Click **Recall test** and try your own answer without looking. Reveal the correct answer, compare, and mark remembered / needs revision.
6. Open **PDF Library** to access both original PDFs. The source PDF link on every question opens its original page when supported by the PDF viewer.

## 2. Recommended local setup
Install Node.js 22.12+ (or current LTS). Open the extracted project folder in VS Code, then open Terminal.

```powershell
npm start
```

Open http://localhost:5173. No npm install is necessary. The HTTP local server also enables offline caching where service workers are supported.
Use the browser's voice controls; direct file mode has no live AI, no service worker and local-storage behavior can vary.

## 3. Optional live Gemini AI (local or Netlify)
Existing Google AI Studio Gemini API key can be used if still valid and has available quota.

1. Copy `.env.example` into a new root file named `.env`.
2. Enter a new strong private access password of at least 12 characters (not your Gemini API key), your real Google API key and configured model.
3. Start/restart `npm start`.
4. Open the app → Settings (top-right avatar) → Private Live AI access → enter the **same private access password**, then Save settings.
5. Select a question → **AI से समझें**, or use AI Tutor. Choose easy Hindi explanation, memory trick, exam answer or viva practice. You can also type/speak a question. Recall practice can send a learner answer for AI feedback.
6. If live AI reports quota/403/404, inspect Google AI Studio key/model access and billing. Free quota is not guaranteed. The site does not enable billing, automatically use another provider or store the provider API key in the browser.
7. Requests send the selected notes and your entered message to Google's Gemini service; avoid sensitive personal details.

```env
APP_ACCESS_CODE=YOUR_OWN_LONG_RANDOM_PASSWORD
GEMINI_API_KEY=YOUR_REAL_GEMINI_KEY
GEMINI_MODEL=gemini-3.1-flash-lite
```

Do not use the example values as real credentials. Do not use VITE_ credentials. Never paste the API key in the website's password field or upload .env to GitHub. Require an authorized private access code for AI requests; the in-process rate limiter is best-effort, not a production-scale quota guarantee. Static notes are accessible to anyone who can open the deployed site.

## 4. Deploy on Netlify
Use **Import an existing Git project** so the Netlify Function is deployed. Keep your repo private if desired, but a public Netlify URL can expose static notes to anyone with the URL. If you only want offline/local study, skip deployment.
- Git branch: main
- Base directory: blank
- Build command: blank (plain static HTML/CSS/JS)
- Publish directory: public
- Functions directory: netlify/functions
- netlify.toml includes these settings automatically.

Set Environment Variables in Netlify (not in code):
APP_ACCESS_CODE (secret), GEMINI_API_KEY (secret), GEMINI_MODEL (not secret).
If your plan allows it, use Functions-only scope. Otherwise use All scopes and leave scanning enabled.
Deploy again after changing environment variables. If you don't configure the AI, all notes, original PDF links, recall test, browser speech and progress tracking still work.

## 5. Mobile install
Open your Netlify HTTPS site on your phone.
- Chrome/Android: menu → Install app or Add to Home Screen (if supported).
- Safari/iPhone: Share → Add to Home Screen.
- Load once online and allow the cache to complete. Static notes and UI are cached; PDF rendering/download offline depends on the browser, especially range requests. Live Gemini, some speech recognition and online TTS voices need internet.
Progress is local to the device/browser; use the Progress page to download/restore a backup. The access password is session-only.

## Content & study method
- Original documents: MCA all six subjects (62 pages) + MCA 121 Data Structure Using C++ (36 pages).
- 178 solved questions, 48 practice questions, 3 DSA reference revision sheets.
- Each question reflects the original study notes and links to its PDF page. Diagrams in the web version include the original static diagrams where possible.
- Default exam date 5 January 2027, editable in Settings.
- Priority labels are study recommendations, not a prediction of the exam.
- Remembered / needs revision scheduling is self-assessed: next day or 20 minutes, respectively.
- Try Listen → Speak/Write without looking → Reveal → Mark → Review.
- AI can make mistakes; cross-check important formulas and code against the PDF.
- All notes use simple Hindi/English technical vocabulary; C++ snippets are not necessarily complete standalone programs.

## Project files
public/index.html, style.css, app.js — website
public/data/bank.js — complete local content
public/pdfs/ — two exact supplied PDFs
public/assets/ — icons, Hindi font, diagrams
public/sw.js, manifest.webmanifest — offline/mobile support
netlify/functions/tutor.mjs — protected Gemini API
netlify/lib/bank.mjs — server notes context
server.mjs — local optional Node server (no dependencies)
tests/website.test.mjs — data, DOM-harness, access and mocked Gemini tests

Run `npm test` to check the question bank, basic UI state and server endpoint without spending API credits.

If you edit the content in public/data/bank.js, run `node sync-bank.mjs` to refresh the server's grounded AI context. Then run `npm test`.

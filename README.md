# Quotable: random quote generator

A mobile-first web app for discovering, saving and sharing short quotes. Built with HTML5, CSS3 and vanilla JavaScript, with no frameworks, libraries or build step.

## Features
- Random quotes, with no repeats until the whole topic has been shown
- Topic filters: All, Wisdom, Courage, Action
- Save favorites (kept in `localStorage`)
- Copy to clipboard, and native sharing where supported (otherwise copies)
- Light and dark themes that follow the system setting on first visit
- Keyboard shortcut: press `N` for a new quote
- Semantic markup, visible focus states, live announcements and reduced-motion support

## Project structure
```
random-quote-generator/
├── index.html
├── README.md
├── assets/
│   └── favicon.svg
├── css/
│   └── styles.css
└── js/
    ├── app.js       # behavior
    └── quotes.js    # quote data
```

## Run locally
Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```
Then visit `http://localhost:8000`. Clipboard and share features need `localhost` or HTTPS in some browsers.

## Add a quote
Append an object to `js/quotes.js`:

```js
{ id: 13, topic: "Wisdom", text: "…", author: "…", source: "…" }
```
Keep each `id` unique. A new `topic` gets its own filter button automatically. Check the attribution and your right to use the text before adding it.

## Deploy (GitHub Pages)
1. Push the folder contents to a repository.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**, then `main` and `/ (root)`.

All paths are relative, so the app also works from a subfolder.

## Browser support
Current versions of Chrome, Edge, Firefox and Safari.

## Manual test checklist
- [ ] Layout at 375px and 1440px, with no horizontal scrolling
- [ ] Each topic filter
- [ ] Save, reload, then remove a quote
- [ ] Copy and share
- [ ] Theme toggle persists after reload
- [ ] Keyboard-only navigation

"use strict";

const $ = (id) => document.getElementById(id);
const FAVORITES_KEY = "quotable-favorites";
const THEME_KEY = "quotable-theme";

// Storage can be blocked (private mode, strict settings), so fail quietly.
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } }
};

let topic = "All";
let current = null;
let queue = [];
let favorites = loadFavorites();

function loadFavorites() {
  try {
    const ids = JSON.parse(store.get(FAVORITES_KEY));
    return Array.isArray(ids) ? ids.filter((id) => QUOTES.some((q) => q.id === id)) : [];
  } catch { return []; }
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Shows every quote in the topic once before any repeats.
function nextQuote() {
  if (!queue.length) {
    queue = shuffle(QUOTES.filter((q) => topic === "All" || q.topic === topic));
    if (queue.length > 1 && queue.at(-1) === current) queue.unshift(queue.pop());
  }
  current = queue.pop();
  $("quote-text").textContent = current.text;
  $("quote-author").textContent = current.author;
  $("quote-source").textContent = current.source;
  $("status").textContent = "";
  const card = document.querySelector(".quote-card");
  card.classList.remove("is-fresh");
  void card.offsetWidth; // restart the animation
  card.classList.add("is-fresh");
  updateSaveButton();
}

function updateSaveButton() {
  const saved = favorites.includes(current.id);
  $("save-quote").textContent = saved ? "Saved" : "Save";
  $("save-quote").setAttribute("aria-pressed", String(saved));
}

function toggleFavorite(id) {
  const removing = favorites.includes(id);
  favorites = removing ? favorites.filter((f) => f !== id) : [id, ...favorites];
  const stored = store.set(FAVORITES_KEY, JSON.stringify(favorites));
  $("status").textContent = stored
    ? (removing ? "Removed from saved quotes." : "Saved.")
    : "Your browser is blocking storage, so this lasts only until you close the page.";
  renderFavorites();
  updateSaveButton();
}

function renderFavorites() {
  const items = favorites.map((id) => {
    const quote = QUOTES.find((q) => q.id === id);
    const li = document.createElement("li");
    const text = document.createElement("p");
    const row = document.createElement("div");
    const author = document.createElement("span");
    const remove = document.createElement("button");
    text.textContent = quote.text;
    author.textContent = quote.author;
    remove.type = "button";
    remove.className = "btn";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove quote by ${quote.author}`);
    remove.addEventListener("click", () => toggleFavorite(id));
    row.append(author, remove);
    li.append(text, row);
    return li;
  });
  $("saved-list").replaceChildren(...items);
  $("saved-empty").hidden = items.length > 0;
}

const formatted = () => `“${current.text}” (${current.author})`;

async function copyQuote() {
  try {
    await navigator.clipboard.writeText(formatted());
    $("status").textContent = "Copied to clipboard.";
  } catch {
    $("status").textContent = "Copy failed. Select the quote text and copy it manually.";
  }
}

async function shareQuote() {
  if (!navigator.share) {
    await copyQuote();
    return;
  }
  try {
    await navigator.share({ text: formatted() });
  } catch (error) {
    if (error.name !== "AbortError") await copyQuote();
  }
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("theme-toggle").setAttribute("aria-pressed", String(theme === "dark"));
}

["All", ...new Set(QUOTES.map((q) => q.topic))].forEach((name) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn";
  button.textContent = name;
  button.setAttribute("aria-pressed", String(name === topic));
  button.addEventListener("click", () => {
    topic = name;
    queue = [];
    [...$("filters").children].forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    nextQuote();
  });
  $("filters").append(button);
});

$("new-quote").addEventListener("click", nextQuote);
$("save-quote").addEventListener("click", () => toggleFavorite(current.id));
$("copy-quote").addEventListener("click", copyQuote);
$("share-quote").addEventListener("click", shareQuote);
$("theme-toggle").addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  store.set(THEME_KEY, theme);
});
document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "n" && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) nextQuote();
});

setTheme(store.get(THEME_KEY) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
renderFavorites();
nextQuote();

// =====================================================================
// lang.js: the English / Tagalog / Cebuano buttons.
// The words themselves are in translations.js.
//
// How it works:
//  1. It remembers the English of every text on the page.
//  2. When you tap a language, it swaps each text with the one in translations.js.
//  3. It watches the page, so texts that site.js adds later are translated too.
// =====================================================================

// Button value -> place in the translations list (English is the original, so no number)
const LANGUAGES = { en: null, fil: 0, ceb: 1 };
const ATTRIBUTES = ["alt", "aria-label"]; // words for screen readers

const originals = new WeakMap(); // text or element -> its English and what we show now
let language = startLanguage();

// Saved choice first, then the phone's own language, then English
function startLanguage() {
  let saved = null;
  try { saved = localStorage.getItem("language"); } catch { /* private mode: no saved choice */ }
  if (saved in LANGUAGES) return saved;
  const device = (navigator.language || "").toLowerCase();
  if (device.startsWith("ceb")) return "ceb";
  if (device.startsWith("fil") || device.startsWith("tl")) return "fil";
  return "en";
}

function translate(english) {
  const i = LANGUAGES[language];
  const key = english.trim().replace(/\s+/g, " ");
  if (i === null || !key) return english;

  let words = Object.hasOwn(TRANSLATIONS, key) ? TRANSLATIONS[key][i] : null;
  if (!words) {
    const pattern = TRANSLATION_PATTERNS.find(([rule]) => rule.test(key));
    if (!pattern) return english; // not in the list: stay in English
    words = key.replace(pattern[0], pattern[i + 1]);
  }
  // Keep the spaces around the text
  return english.match(/^\s*/)[0] + words + english.match(/\s*$/)[0];
}

// Swap one value. "name" is "text" or the attribute name.
function swap(node, name, now, write) {
  if (!originals.has(node)) originals.set(node, {});
  const saved = originals.get(node);
  // First time, or site.js wrote something new: that is the new English
  if (!saved[name] || saved[name].shown !== now) saved[name] = { english: now };
  const shown = translate(saved[name].english);
  saved[name].shown = shown;
  if (shown !== now) write(shown);
}

function translateTree(root) {
  if (root.nodeType === Node.TEXT_NODE) {
    if (root.parentElement && !root.parentElement.closest("script, style, .lang-bar")) {
      swap(root, "text", root.nodeValue, (v) => { root.nodeValue = v; });
    }
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE || root.matches(".lang-bar")) return;
  ATTRIBUTES.forEach((name) => {
    if (root.hasAttribute(name)) swap(root, name, root.getAttribute(name), (v) => root.setAttribute(name, v));
  });
  root.childNodes.forEach(translateTree);
}

function showLanguage() {
  document.documentElement.lang = language; // screen readers use the right voice
  document.querySelectorAll(".lang-bar button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  });
  translateTree(document.body);
}

document.querySelectorAll(".lang-bar button").forEach((button) => {
  button.addEventListener("click", () => {
    language = button.dataset.lang;
    try { localStorage.setItem("language", language); } catch { /* private mode: works, but is not remembered */ }
    showLanguage();
  });
});

// Translate what site.js and reviews.js add later (menu, buttons, "Photo 2 of 11"...)
new MutationObserver((changes) => {
  changes.forEach((change) => {
    if (change.type === "attributes") translateTree(change.target);
    else change.addedNodes.forEach(translateTree);
  });
}).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ATTRIBUTES });

// site.js sets <html lang> from site.json: put the chosen language back
new MutationObserver(() => {
  if (document.documentElement.lang !== language) document.documentElement.lang = language;
}).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

showLanguage();

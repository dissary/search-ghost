// Search Ghost - deletes Google search result pages from Chrome history as they are visited.

const DEFAULTS = { enabled: true, addressBarOnly: false, removed: 0 };

// google.com, google.de, google.co.uk, google.com.my, etc.
const GOOGLE_HOST = /^(www\.)?google\.(co\.|com\.)?[a-z]{2,3}$/i;

function isGoogleSearch(urlStr, addressBarOnly) {
  let u;
  try { u = new URL(urlStr); } catch { return false; }
  if (!GOOGLE_HOST.test(u.hostname)) return false;
  if (u.pathname !== "/search" || !u.searchParams.has("q")) return false;
  if (!addressBarOnly) return true;
  // Searches typed into Chrome's address bar carry sourceid=chrome (or client=chrome...).
  const client = u.searchParams.get("client") || "";
  return u.searchParams.get("sourceid") === "chrome" || client.startsWith("chrome");
}

async function getSettings() {
  return chrome.storage.local.get(DEFAULTS);
}

// Counter updates run one after another so near-simultaneous searches don't lose a count.
let countQueue = Promise.resolve();
function bumpCount(n) {
  countQueue = countQueue.then(async () => {
    const { removed } = await chrome.storage.local.get({ removed: 0 });
    await chrome.storage.local.set({ removed: removed + n });
  }).catch(() => {});
  return countQueue;
}

// Chrome's address bar also keeps its own "Shortcuts" list of searches you picked from
// the dropdown. It stores a tidied-up search address, e.g.
//   https://www.google.com/search?q=haaa&oq=&sourceid=chrome&ie=UTF-8
// rather than the address that was actually visited, so deleting the visited page
// leaves the shortcut behind. Chrome drops a shortcut when its exact address is
// deleted from history, so we briefly add that address and delete it again.
function shortcutUrls(urlStr) {
  const u = new URL(urlStr);
  // Encode the way Chrome does: keep A-Z a-z 0-9 - _ . ! ~ * ' ( ), spaces become "+".
  // (URLSearchParams would turn "~" into "%7E" and miss the shortcut.)
  const q = encodeURIComponent(u.searchParams.get("q")).replace(/%20/g, "+");
  const base = `${u.origin}/search?q=${q}`;
  return [
    `${base}&oq=&sourceid=chrome&ie=UTF-8`,
    `${base}&sourceid=chrome&ie=UTF-8`,
  ];
}

// Addresses we add only to delete them; onVisited must not count them as searches.
const synthetic = new Set();

async function deleteShortcuts(urlStr) {
  for (const url of shortcutUrls(urlStr)) {
    if (url === urlStr) continue; // already deleted by the caller
    synthetic.add(url);
    try {
      await chrome.history.addUrl({ url });
      await chrome.history.deleteUrl({ url });
    } finally {
      setTimeout(() => synthetic.delete(url), 5000);
    }
  }
}

async function removeSearch(urlStr) {
  await chrome.history.deleteUrl({ url: urlStr });
  await deleteShortcuts(urlStr);
}

// Delete each search the moment Chrome records it.
chrome.history.onVisited.addListener(async (item) => {
  if (synthetic.has(item.url)) return;
  const s = await getSettings();
  if (!s.enabled || !isGoogleSearch(item.url, s.addressBarOnly)) return;
  await removeSearch(item.url);
  await bumpCount(1);
});

// Popup asks us to clear searches already in history.
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== "cleanPast") return;
  (async () => {
    try {
      const s = await getSettings();
      const items = await chrome.history.search({ text: "", startTime: 0, maxResults: 100000 });
      const matches = items.filter((i) => isGoogleSearch(i.url, s.addressBarOnly));
      for (const i of matches) await removeSearch(i.url);
      await bumpCount(matches.length);
      sendResponse({ cleaned: matches.length });
    } catch (err) {
      sendResponse({ error: String(err?.message || err) });
    }
  })();
  return true; // keep the message channel open for the async reply
});

chrome.runtime.onInstalled.addListener(async () => {
  const current = await chrome.storage.local.get(null);
  await chrome.storage.local.set({ ...DEFAULTS, ...current });
});

if (typeof module !== "undefined") module.exports = { isGoogleSearch, shortcutUrls };

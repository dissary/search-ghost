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

// Delete each search the moment Chrome records it.
chrome.history.onVisited.addListener(async (item) => {
  const s = await getSettings();
  if (!s.enabled || !isGoogleSearch(item.url, s.addressBarOnly)) return;
  await chrome.history.deleteUrl({ url: item.url });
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
      for (const i of matches) await chrome.history.deleteUrl({ url: i.url });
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

if (typeof module !== "undefined") module.exports = { isGoogleSearch };

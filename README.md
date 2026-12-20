# Search Ghost: stop old Google searches showing up in Chrome's address bar

**Search Ghost** is a small Chrome extension that removes your Google searches from Chrome history as soon as you make them. Your old searches stop showing up as suggestions in the address bar (the omnibox) when you start typing.

If you've ever started typing in Chrome and had an old, embarrassing or private search pop up, this is for you.

- Works in Google Chrome, and should also work in other Chromium browsers (Edge, Brave, Opera, Vivaldi). It has only been tested in code so far, not inside each browser.
- Free and open source, with no account, no tracking and no network requests.
- Only two permissions: `history` and `storage`.

---

## What it does

| Feature | What happens |
|---|---|
| **Automatic removal** | Every time you search Google, the results page is deleted from your Chrome history right after it loads. |
| **Clear past Google searches** | One click removes every Google search that is already in your history. |
| **Address bar searches only** (optional) | Removes only searches typed into Chrome's address bar, and keeps searches you made on google.com itself. |
| **Counter** | Shows how many searches it has removed so far. |

It recognises Google in any country: google.com, google.co.uk, google.de, google.com.my, google.co.in, google.fr and so on. It ignores fake look-alike sites such as `google.evil.com`, and other Google pages such as Maps or Gmail.

---

## Install (about 1 minute)

Search Ghost isn't on the Chrome Web Store. You install it straight from this folder:

1. **Download the code.** Click the green **Code** button at the top of this page and choose **Download ZIP**, then unzip it. (Or run `git clone https://github.com/dissary/search-ghost.git`.)
2. Open Chrome and go to **`chrome://extensions`**.
3. Turn on **Developer mode** (the switch in the top-right corner).
4. Click **Load unpacked** and select the unzipped `search-ghost` folder (the one that contains `manifest.json`).
5. Click the puzzle-piece icon in the toolbar and **pin** Search Ghost so it's easy to reach.

That's it. It starts working right away.

> Keep the folder where it is. Chrome loads the extension from that folder, so deleting or moving it will remove the extension.

---

## How to use it

Click the Search Ghost icon in your toolbar to open its menu:

- **On**: turn automatic removal on or off.
- **Address bar searches only**: tick this if you only want to hide what you type into the address bar, and keep searches you made on google.com.
- **Clear past Google searches**: removes Google searches that are already in your history. Use this once after installing to clean up your old searches.
- **Searches removed so far**: a running count.

### Getting rid of suggestions that are already there

Search Ghost clears searches from your **history**. Chrome can still remember a few things in other places:

- **A suggestion still appears after clearing:** hover over it in the address bar dropdown and click the **✕** next to it, or press **Shift + Delete** (**Shift + Fn + Delete** on a Mac).
- **Suggestions that come from Google itself** (trending searches, or your Google account's search history) are not stored in Chrome. See the limits below.

---

## What it can't do (please read)

Search Ghost is a history cleaner, not a privacy shield. Be clear on what it does **not** do:

- **Google still receives your search.** The extension can't stop a search from being sent to Google, and it can't read what you type in the address bar. It only deletes the record from your local Chrome history afterwards.
- **It doesn't touch your Google account activity.** If you're signed in to Google, your searches may also be saved to your account under **Web & App Activity**. That is stored on Google's servers, not in Chrome. To manage it, go to [myactivity.google.com](https://myactivity.google.com) and either delete it there or turn off Web & App Activity.
- **There's a brief moment before deletion.** A search sits in history for a split second between the page loading and Search Ghost deleting it.
- **It doesn't replace Incognito mode.** For searches you never want saved anywhere on your computer, use an Incognito window (`Ctrl + Shift + N`, or `⌘ + Shift + N` on a Mac).
- **Synced devices:** if Chrome sync is on, deleting history here also deletes it from your other synced devices. That is usually what you want, but be aware of it.

---

## Privacy

- Search Ghost makes **no network requests** and sends no data anywhere.
- It stores only three things on your computer: whether it's on, whether "Address bar searches only" is ticked, and the removal count.
- It's open source. All the logic is in [`background.js`](background.js), which is about 100 lines.

---

## FAQ

**Will this delete my other browsing history?**
No. It only deletes Google search results pages (addresses like `google.com/search?q=...`). Every other website stays in your history.

**Does it work with Bing, DuckDuckGo or other search engines?**
Not at the moment. It only handles Google.

**Does it work in Incognito?**
Incognito doesn't save history in the first place, so there is nothing for it to remove.

**How do I uninstall it?**
Go to `chrome://extensions`, find Search Ghost and click **Remove**.

**How does "Address bar searches only" tell the two kinds of search apart?**
When you search from Chrome's address bar, Chrome adds `sourceid=chrome` (or a `client=chrome…` tag) to the Google address. Searches typed on google.com don't have this tag, so they're left alone.

---

## For developers

```
search-ghost/
  manifest.json   Manifest V3; permissions: history, storage
  background.js   Google search detector, live deletion, "clear past" handler, default settings
  popup.html      The toolbar menu
  popup.js        Reads and saves settings, runs "clear past", shows the counts
```

How it works: `chrome.history.onVisited` fires when Chrome records a visit. If the address is a Google search (host matches `google.<country>`, the path is `/search`, and there is a `q` parameter), the extension calls `chrome.history.deleteUrl`. Chrome's address bar also keeps its own Shortcuts list, saved under a simplified search address (`/search?q=...&oq=&sourceid=chrome&ie=UTF-8`) that never matches the visited one. So the extension also adds that simplified address to history for a moment and deletes it, which makes Chrome drop the shortcut.

`background.js` exports `isGoogleSearch` when run under Node, so you can test the detector without loading Chrome.

---

## License

[MIT](LICENSE). It's free to use, change and share.

---

**Keywords:** Chrome extension to delete Google search history · remove Google searches from Chrome history · stop Chrome address bar suggestions · hide omnibox suggestions · clear Chrome search suggestions · remove autocomplete suggestions in Chrome · delete old searches from URL bar · Chrome history cleaner · auto delete search history · Manifest V3 extension

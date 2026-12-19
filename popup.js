const $ = (id) => document.getElementById(id);

async function render() {
  const s = await chrome.storage.local.get({ enabled: true, addressBarOnly: false, removed: 0 });
  $("enabled").checked = s.enabled;
  $("addressBarOnly").checked = s.addressBarOnly;
  $("count").textContent = `Searches removed so far: ${s.removed}`;
}

for (const key of ["enabled", "addressBarOnly"]) {
  $(key).addEventListener("change", (e) => chrome.storage.local.set({ [key]: e.target.checked }));
}

$("clean").addEventListener("click", async () => {
  $("status").textContent = "Clearing…";
  try {
    const res = await chrome.runtime.sendMessage({ type: "cleanPast" });
    if (res?.error) throw new Error(res.error);
    $("status").textContent = `Removed ${res?.cleaned ?? 0} past searches.`;
  } catch (err) {
    $("status").textContent = `Couldn't clear: ${err.message}`;
  }
  render();
});

render();

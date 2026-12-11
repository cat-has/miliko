/* Web Worker: filters and ranks portfolio projects off the main thread.
   Classic worker (no imports), so it runs everywhere.

   In : { id, type: 'init',   items }                       optional: send the list once
        { id, type: 'filter', items?, query?, tag? }        items optional after 'init'
   Out: { id, results }                                      matching items, best matches first
        { id, error }                                        if something went wrong            */

let store = [];      // items received via 'init' (or the last 'filter' call)
let index = [];      // precomputed search text, parallel to `store`

// Lowercase + strip accents, so "cafe" matches "Café".
const normalize = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

function setItems(items) {
  store = Array.isArray(items) ? items : [];
  index = store.map((p) => ({
    title: normalize(p.title),
    tags: (p.tags || []).map(normalize),
    all: normalize([p.title, p.summary, p.description, ...(p.tags || [])].join(' '))
  }));
}

function filter(query, tag) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const wantedTag = tag && tag !== 'All' ? normalize(tag) : null;
  const scored = [];

  for (let i = 0; i < store.length; i++) {
    const entry = index[i];
    if (wantedTag && !entry.tags.includes(wantedTag)) continue;
    if (!words.every((w) => entry.all.includes(w))) continue; // every word must match (AND)

    // Rank: title hits count most, then tag hits; ties keep the original order.
    let score = 0;
    for (const w of words) {
      if (entry.title.includes(w)) score += 3;
      if (entry.tags.some((t) => t.includes(w))) score += 1;
    }
    scored.push({ item: store[i], score, order: i });
  }

  if (words.length) scored.sort((a, b) => b.score - a.score || a.order - b.order);
  return scored.map((s) => s.item);
}

self.addEventListener('message', (event) => {
  const { id, type, items, query = '', tag = 'All' } = event.data || {};
  try {
    if (type === 'init') {
      setItems(items);
      self.postMessage({ id, results: store });
      return;
    }
    if (type !== 'filter' && type !== 'search') return;
    if (Array.isArray(items)) setItems(items); // keeps working when the page sends items each time
    self.postMessage({ id, results: filter(query, tag) });
  } catch (err) {
    self.postMessage({ id, error: String((err && err.message) || err) });
  }
});

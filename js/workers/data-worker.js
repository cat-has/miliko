/* Filters projects off the main thread.
   In:  { id, type: 'filter', items, query, tag }
   Out: { id, results } */
self.addEventListener('message', (e) => {
  const { id, type, items = [], query = '', tag = 'All' } = e.data || {};
  if (type !== 'filter') return;
  const q = String(query).trim().toLowerCase();
  const results = items.filter((p) =>
    (tag === 'All' || (p.tags || []).includes(tag)) &&
    (!q || [p.title, p.summary, ...(p.tags || [])].join(' ').toLowerCase().includes(q))
  );
  self.postMessage({ id, results });
});

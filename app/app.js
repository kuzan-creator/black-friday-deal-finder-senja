// Senja Deals — the deal finder. Deals live in deals.js; this file renders them,
// filters them, and sorts them. No network: everything runs from local files.
import { deals, checkedNote } from './deals.js';

const app = document.getElementById('app');
const money = (n) => '$' + n.toLocaleString('en-US');
const pct = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;

export function verdictOf(d) {
  const p = pct(d);
  if (p >= 50) return { cls: 'real', label: 'REAL DEAL', why: d.why || 'Half price or better — the deepest cut on this board.' };
  if (p >= 30) return { cls: 'real', label: 'REAL DEAL', why: d.why || 'A big cut on a named product at a named store.' };
  if (p >= 20) return { cls: 'strong', label: 'STRONG DEAL', why: d.why || 'A solid cut, worth it if you wanted this anyway.' };
  return { cls: 'weak', label: 'WEAK DEAL', why: d.why || 'A small cut — only buy if you needed it at full price.' };
}

const state = { q: '', cat: 'All', store: 'All', minOff: 0, sort: 'off' };
const cats = ['All', ...new Set(deals.map((d) => d.category))];
const stores = ['All', ...new Set(deals.map((d) => d.store))];

function matches(d) {
  if (state.cat !== 'All' && d.category !== state.cat) return false;
  if (state.store !== 'All' && d.store !== state.store) return false;
  if (pct(d) < state.minOff) return false;
  if (state.q) {
    const hay = (d.title + ' ' + d.store + ' ' + d.category).toLowerCase();
    if (!hay.includes(state.q.toLowerCase())) return false;
  }
  return true;
}

function sorted(list) {
  const l = [...list];
  if (state.sort === 'off') l.sort((a, b) => pct(b) - pct(a));
  else if (state.sort === 'low') l.sort((a, b) => a.price - b.price);
  else if (state.sort === 'high') l.sort((a, b) => b.price - a.price);
  else if (state.sort === 'az') l.sort((a, b) => a.title.localeCompare(b.title));
  return l;
}

function cardHTML(d) {
  const v = verdictOf(d);
  return `<article class="card">
    <span class="badge">-${pct(d)}%</span>
    <h2><a href="#/deal/${d.id}">${d.title}</a></h2>
    <p class="meta"><b>${d.store}</b> &middot; ${d.category}</p>
    <p class="prices"><span class="now">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="save">Save ${money(saved(d))}</span></p>
    <span class="verdict ${v.cls}">${v.label}</span>
    <p class="evidence">${v.why}</p>
    <p class="checked">Checked ${d.checked} &middot; ${d.source}</p>
    <a class="store-link" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} &rarr;</a>
  </article>`;
}

function renderList() {
  const avg = Math.round(deals.reduce((s, d) => s + pct(d), 0) / deals.length);
  const best = Math.max(...deals.map(pct));
  const shown = sorted(deals.filter(matches));
  app.innerHTML = `
  <section class="hero">
    <h1>Real Black Friday deals, <em>checked by hand</em> — not inflated “was” prices.</h1>
    <p>Every deal below was read at its store (or a deals source naming the store) on 28 November 2026. Search it, filter it by category, store and discount, and see at a glance whether it is really a deal.</p>
    <div class="stats">
      <div class="stat"><b>${deals.length}</b><span>verified deals</span></div>
      <div class="stat hot"><b>${avg}%</b><span>average discount</span></div>
      <div class="stat hot"><b>-${best}%</b><span>deepest cut</span></div>
      <div class="stat"><b>${stores.length - 1}</b><span>stores</span></div>
    </div>
  </section>
  <section class="controls">
    <div class="searchrow">
      <input type="search" id="q" placeholder="Search deals — try “AirPods”, “TV”, “Dyson”…" value="${state.q.replace(/"/g, '&quot;')}" aria-label="Search deals">
      <select id="store" aria-label="Filter by store">${stores.map((s) => `<option${s === state.store ? ' selected' : ''}>${s}</option>`).join('')}</select>
      <select id="minoff" aria-label="Minimum discount">
        <option value="0"${state.minOff === 0 ? ' selected' : ''}>Any discount</option>
        <option value="20"${state.minOff === 20 ? ' selected' : ''}>20% off or more</option>
        <option value="30"${state.minOff === 30 ? ' selected' : ''}>30% off or more</option>
        <option value="50"${state.minOff === 50 ? ' selected' : ''}>50% off or more</option>
      </select>
      <select id="sort" aria-label="Sort deals">
        <option value="off"${state.sort === 'off' ? ' selected' : ''}>Biggest discount first</option>
        <option value="low"${state.sort === 'low' ? ' selected' : ''}>Lowest price first</option>
        <option value="high"${state.sort === 'high' ? ' selected' : ''}>Highest price first</option>
        <option value="az"${state.sort === 'az' ? ' selected' : ''}>Name A–Z</option>
      </select>
    </div>
    <div class="chips">${cats.map((c) => `<button class="chip" data-cat="${c}" aria-pressed="${c === state.cat}">${c}</button>`).join('')}</div>
  </section>
  <p class="countline">Showing <b>${shown.length}</b> of <b>${deals.length}</b> deals &middot; ${checkedNote}</p>
  ${shown.length ? `<div class="grid">${shown.map(cardHTML).join('')}</div>` : `<div class="empty"><h2>No deals match that search.</h2><p>Try a different word, or clear a filter.</p></div>`}`;

  document.getElementById('q').addEventListener('input', (e) => { state.q = e.target.value; refreshGrid(); });
  document.getElementById('store').addEventListener('change', (e) => { state.store = e.target.value; renderList(); });
  document.getElementById('minoff').addEventListener('change', (e) => { state.minOff = +e.target.value; renderList(); });
  document.getElementById('sort').addEventListener('change', (e) => { state.sort = e.target.value; renderList(); });
  app.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => { state.cat = b.dataset.cat; renderList(); }));
}

function refreshGrid() {
  // Live search: re-render only the grid + count, keeping the search box focused.
  const shown = sorted(deals.filter(matches));
  const line = app.querySelector('.countline');
  if (line) line.innerHTML = `Showing <b>${shown.length}</b> of <b>${deals.length}</b> deals &middot; ${checkedNote}`;
  const old = app.querySelector('.grid, .empty');
  if (old) old.outerHTML = shown.length ? `<div class="grid">${shown.map(cardHTML).join('')}</div>` : `<div class="empty"><h2>No deals match that search.</h2><p>Try a different word, or clear a filter.</p></div>`;
}

function renderDetail(d) {
  const v = verdictOf(d);
  document.title = `${d.title} | Senja Deals`;
  app.innerHTML = `
  <article class="detail">
    <span class="badge big">-${pct(d)}%</span>
    <h1>${d.title}</h1>
    <p class="meta"><b>${d.store}</b> &middot; ${d.category}</p>
    <p class="prices"><span class="now">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="save">You save ${money(saved(d))}</span></p>
    <p><span class="verdict ${v.cls}">${v.label}</span></p>
    <p>${v.why}</p>
    <dl>
      <dt>Store</dt><dd>${d.store}</dd>
      <dt>Sale price</dt><dd>${money(d.price)}</dd>
      <dt>Usual price</dt><dd>${money(d.was)}</dd>
      <dt>Discount</dt><dd>${pct(d)}% off — save ${money(saved(d))}</dd>
      <dt>Price checked</dt><dd>${d.checked}</dd>
      <dt>Checked at</dt><dd>${d.source}</dd>
    </dl>
    <a class="store-link" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} &rarr;</a>
    <br><a class="back" href="#/">&larr; Back to all deals</a>
  </article>`;
}

function render() {
  window.__shotReady = false;
  const m = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (m) {
    const d = deals.find((x) => x.id === decodeURIComponent(m[1]));
    if (d) renderDetail(d);
    else { document.title = 'Not found | Senja Deals'; app.innerHTML = `<div class="empty"><h2>Deal not found.</h2><p><a href="#/">Back to all deals</a></p></div>`; }
  } else {
    document.title = 'Senja Deals — Black Friday Deal Finder 2026';
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();

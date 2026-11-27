// HTML for the deal board: the card each deal gets in the list, the list
// page with its controls, and the detail page for one deal. Every value that
// comes from the data is escaped before it goes into the page.

import { checkedLabel, dealScore, discountPercent, savedAmount, usd, verdictOf } from "./verdicts.js";

const escape = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

export function dealCard(deal) {
  const verdict = verdictOf(deal);
  const off = discountPercent(deal);
  return `<article class="card verdict-${escape(deal.verdict)}">
  <div class="card-top">
    <span class="store">${escape(deal.store)}</span>
    <span class="category">${escape(deal.category)}</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h3>
  <p class="prices"><strong class="sale">${usd(deal.price)}</strong>
    <s class="was">${usd(deal.was)}</s>
    <span class="off">−${off}%</span></p>
  <p class="save">You save ${usd(savedAmount(deal))}</p>
  <p class="verdict"><span class="badge">${escape(verdict.label)}</span>
    <span class="note">${escape(deal.note)}</span></p>
  <p class="meta">Checked ${escape(checkedLabel(deal.checked))}</p>
  <p class="actions">
    <a class="store-link" href="${escape(deal.url)}" target="_blank" rel="noopener">See it at ${escape(deal.store)} ↗</a>
    <a class="details-link" href="#/deal/${encodeURIComponent(deal.id)}">Details</a>
  </p>
</article>`;
}

export function cardGrid(shown) {
  if (shown.length === 0) {
    return `<p class="empty">No deals match those filters. Clear the search or lower the minimum discount.</p>`;
  }
  return `<div class="grid">${shown.map(dealCard).join("")}</div>`;
}

export function controls(state, categories, stores) {
  const categoryOptions = ["All categories", ...categories]
    .map((c) => `<option value="${escape(c)}"${state.category === c ? " selected" : ""}>${escape(c)}</option>`)
    .join("");
  const storeOptions = ["All stores", ...stores]
    .map((s) => `<option value="${escape(s)}"${state.store === s ? " selected" : ""}>${escape(s)}</option>`)
    .join("");
  const discountOptions = [
    ["0", "Any discount"],
    ["20", "20% off or more"],
    ["40", "40% off or more"],
    ["50", "50% off or more"],
  ]
    .map(([v, label]) => `<option value="${v}"${String(state.minOff) === v ? " selected" : ""}>${label}</option>`)
    .join("");
  const sortOptions = [
    ["best", "Best deals first"],
    ["discount", "Biggest discount"],
    ["price", "Lowest price"],
    ["saving", "Biggest saving"],
  ]
    .map(([v, label]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`)
    .join("");
  return `<section class="controls" aria-label="Find a deal">
  <label class="search-label">Search
    <input id="search" type="search" placeholder="Try “AirPods”, “TV” or “vacuum”…" value="${escape(state.query)}">
  </label>
  <label>Category <select id="category">${categoryOptions}</select></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="min-off">${discountOptions}</select></label>
  <label>Sort <select id="sort">${sortOptions}</select></label>
</section>`;
}

export function boardPage(state, shown, total, categories, stores) {
  const savings = shown.reduce((sum, d) => sum + savedAmount(d), 0);
  return `<h1>Black Friday deal radar</h1>
<p class="lede">18 deals checked on Black Friday, 27 November 2026 — each with its
store, its price, its usual price and an honest verdict on whether it is
really a deal. Prices change fast: every card says when its price was read.</p>
${controls(state, categories, stores)}
<p class="count"><strong>${shown.length}</strong> of ${total} deals shown · <strong>${usd(savings)}</strong> total savings on this page</p>
${cardGrid(shown)}`;
}

export function dealPage(deal) {
  const verdict = verdictOf(deal);
  const off = discountPercent(deal);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail verdict-${escape(deal.verdict)}">
  <div class="card-top">
    <span class="store">${escape(deal.store)}</span>
    <span class="category">${escape(deal.category)}</span>
  </div>
  <h1>${escape(deal.title)}</h1>
  <p class="prices big"><strong class="sale">${usd(deal.price)}</strong>
    <s class="was">${usd(deal.was)}</s>
    <span class="off">−${off}%</span></p>
  <p class="save">You save ${usd(savedAmount(deal))} against the usual ${usd(deal.was)}.</p>
  <h2>Is it really a deal?</h2>
  <p class="verdict"><span class="badge">${escape(verdict.label)}</span>
    <span class="note">${escape(deal.note)}</span></p>
  <p class="verdict-blurb">${escape(verdict.blurb)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(deal.store)}</dd>
    <dt>Category</dt><dd>${escape(deal.category)}</dd>
    <dt>Sale price</dt><dd>${usd(deal.price)}</dd>
    <dt>Usual price</dt><dd>${usd(deal.was)}</dd>
    <dt>Discount</dt><dd>${off}% off — save ${usd(savedAmount(deal))}</dd>
    <dt>Price checked</dt><dd>${escape(checkedLabel(deal.checked))}</dd>
    <dt>Where it was read</dt><dd>${escape(deal.source)}</dd>
  </dl>
  <p class="actions">
    <a class="store-link" href="${escape(deal.url)}" target="_blank" rel="noopener">See it at ${escape(deal.store)} ↗</a>
  </p>
  <p class="fineprint">Deal score ${dealScore(deal)} (verdict first, then discount).
  Prices were read once, on Black Friday morning; the store may have changed
  them since — the link above shows the live price.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">Back to all deals</a>.</p>`;
}

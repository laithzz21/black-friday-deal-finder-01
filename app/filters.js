// Filtering and sorting for the deal board: one pure function over the
// deal list, driven by the controls on the page. Search matches the title,
// store and category; the category and store picks must match exactly;
// the discount filter keeps only deals at or above the chosen cut.

import { dealScore, discountPercent, savedAmount } from "./verdicts.js";

export const ALL = "All categories";
export const ALL_STORES = "All stores";

export function uniqueValues(deals, field) {
  return [...new Set(deals.map((deal) => deal[field]))].sort();
}

export function applyFilters(deals, state) {
  const query = state.query.trim().toLowerCase();
  const kept = deals.filter((deal) => {
    if (query !== "" && !`${deal.title} ${deal.store} ${deal.category}`.toLowerCase().includes(query)) return false;
    if (state.category !== ALL && deal.category !== state.category) return false;
    if (state.store !== ALL_STORES && deal.store !== state.store) return false;
    if (discountPercent(deal) < state.minOff) return false;
    return true;
  });
  const sorted = [...kept];
  if (state.sort === "discount") sorted.sort((a, b) => discountPercent(b) - discountPercent(a));
  else if (state.sort === "price") sorted.sort((a, b) => a.price - b.price);
  else if (state.sort === "saving") sorted.sort((a, b) => savedAmount(b) - savedAmount(a));
  else sorted.sort((a, b) => dealScore(b) - dealScore(a));
  return sorted;
}

// Read the board's state from the page's controls, so a screenshot that
// changes a control and re-renders shows the filter really working.
export function readState(root) {
  const pick = (id, fallback) => {
    const el = root.querySelector(id);
    return el ? el.value : fallback;
  };
  return {
    query: pick("#search", ""),
    category: pick("#category", ALL),
    store: pick("#store", ALL_STORES),
    minOff: Number(pick("#min-off", "0")),
    sort: pick("#sort", "best"),
  };
}

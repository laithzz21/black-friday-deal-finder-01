// The "really a deal?" signal: what each verdict means, how a discount is
// worked out from the two prices, and how prices and times are shown.

export const VERDICTS = {
  genuine: { label: "Real deal", rank: 5, blurb: "A genuine low — the deepest cut of its kind this Black Friday." },
  strong: { label: "Strong price", rank: 4, blurb: "A solid saving on a current product, though not a record low." },
  decent: { label: "Decent saving", rank: 3, blurb: "A real discount, but a small one — buy it if you wanted it anyway." },
  routine: { label: "Routine discount", rank: 2, blurb: "A small, everyday-style cut dressed up as a Black Friday deal." },
  "check-was": { label: "Check the was-price", rank: 1, blurb: "The saving is measured against a was-price that may itself be inflated." },
};

export function verdictOf(deal) {
  return VERDICTS[deal.verdict] ?? VERDICTS.routine;
}

export function discountPercent(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedAmount(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function usd(amount) {
  return `$${Number(amount).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function checkedLabel(iso) {
  const when = new Date(iso);
  return `${when.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" })} UTC`;
}

// Rank a deal for the "best first" sort: verdict first, then discount.
export function dealScore(deal) {
  return verdictOf(deal).rank * 100 + discountPercent(deal);
}

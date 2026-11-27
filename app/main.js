// Deal Radar: the board and one page per deal, on hash routes.
//
//   #/            the board, with search and filters
//   #/deal/<id>   one deal, with its verdict and sources
//
// The board keeps its filter state in the page, so changing a control
// re-renders the grid at once. window.__shotReady is false while a page
// renders and true once it is on screen, so a screenshot script knows when
// to capture.

import { deals } from "./data.js";
import { ALL, ALL_STORES, applyFilters, readState, uniqueValues } from "./filters.js";
import { boardPage, cardGrid, dealPage, missingPage } from "./views.js";

const app = document.getElementById("app");
const categories = uniqueValues(deals, "category");
const stores = uniqueValues(deals, "store");

function renderBoard() {
  const state = {
    query: "",
    category: ALL,
    store: ALL_STORES,
    minOff: 0,
    sort: "best",
  };
  const draw = () => {
    const shown = applyFilters(deals, state);
    app.innerHTML = boardPage(state, shown, deals.length, categories, stores);
    const search = app.querySelector("#search");
    const category = app.querySelector("#category");
    const store = app.querySelector("#store");
    const minOff = app.querySelector("#min-off");
    const sort = app.querySelector("#sort");
    search.addEventListener("input", () => {
      state.query = search.value;
      refreshGrid();
    });
    const refresh = () => {
      Object.assign(state, readState(app));
      refreshGrid();
    };
    category.addEventListener("change", refresh);
    store.addEventListener("change", refresh);
    minOff.addEventListener("change", refresh);
    sort.addEventListener("change", refresh);
    window.__shotReady = true;
  };
  const refreshGrid = () => {
    const shown = applyFilters(deals, state);
    const grid = app.querySelector(".grid, .empty");
    const count = app.querySelector(".count");
    if (grid) grid.outerHTML = cardGrid(shown);
    if (count) {
      const savings = shown.reduce((sum, d) => sum + Math.max(0, d.was - d.price), 0);
      count.innerHTML = `<strong>${shown.length}</strong> of ${deals.length} deals shown · <strong>$${savings.toLocaleString("en-US")}</strong> total savings on this page`;
    }
  };
  draw();
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Deal Radar`;
    app.innerHTML = found ? dealPage(found) : missingPage();
    window.scrollTo(0, 0);
    window.__shotReady = true;
  } else {
    document.title = "Deal Radar — Black Friday 2026";
    renderBoard();
    window.scrollTo(0, 0);
  }
}

window.addEventListener("hashchange", render);
render();

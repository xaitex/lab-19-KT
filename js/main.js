import { requireElement } from './dom.js';
import { describeEmptyResult } from './catalog.js';
import { handleCatalogClick } from './actions.js';
import { formatFavorites } from './format.js';
import { calculateStats, countByCategory, countByDifficulty } from './collection.js';
import { renderStats } from './stats.js';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { fillFilterForm, readQueryFromForm } from './filter-form.js';
import { readLinkTarget, renderPagination } from './pagination-view.js';
import { debounce } from './debounce.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { loadCatalog } from './catalog-loader.js';
import { renderCatalogState } from './catalog-view.js';
import { createLatestRequest } from './latest-request.js';
import { updateWithTransition } from './motion.js';
import { showNotice } from './notice.js';
import { rememberImage } from './shared-image.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
const SEARCH_DELAY_MS = 250;
const heading = requireElement('#catalog-title', HTMLHeadingElement);
const list = requireElement('#catalog-list', HTMLUListElement);
const pagination = requireElement('#pagination', HTMLElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const counter = requireElement('#favorites-counter', HTMLParagraphElement);
const statsPanel = requireElement('#stats-section', HTMLElement);
const form = requireElement('#catalog-filter-form', HTMLFormElement);
const status = requireElement('#catalog-status', HTMLParagraphElement);
const searchInput = requireElement('#search-input', HTMLInputElement, form);
const view = {
    list,
    status,
    template,
    emptyBox: requireElement('#catalog-empty', HTMLDivElement),
    emptyText: requireElement('#catalog-empty-text', HTMLParagraphElement),
    errorBox: requireElement('#catalog-error', HTMLDivElement),
    errorText: requireElement('#catalog-error-text', HTMLParagraphElement),
    retryButton: requireElement('#catalog-retry', HTMLButtonElement),
};
const service = createService(readDataSource(new URL(window.location.href)), window.location.search);
const nextSignal = createLatestRequest();
let state = readCatalogQuery(new URLSearchParams(window.location.search));
const favorites = new Set();
function buildAddress(query) {
    const url = new URL(window.location.href);
    url.search = writeCatalogQuery(query, url.searchParams);
    return url.href;
}
function writeAddress(mode) {
    const href = buildAddress(state);
    if (href === window.location.href) {
        return;
    }
    if (mode === 'push') {
        window.history.pushState(null, '', href);
    }
    else {
        window.history.replaceState(null, '', href);
    }
}
function renderItems({ data, total }) {
    for (const id of favorites) {
        list.querySelector(`#exercise-${id} [data-action="favorite"]`)?.setAttribute('aria-pressed', 'true');
    }
    renderStats(statsPanel, total, calculateStats(data), countByCategory(data), countByDifficulty(data));
}
function renderResult(result, context) {
    renderCatalogState(view, result, context);
    if (result.status === 'success') {
        renderItems(result.data);
        renderPagination(pagination, result.data, (number) => buildAddress({ ...state, page: number }));
    }
    else {
        pagination.hidden = true;
        if (result.status === 'empty') {
            renderItems({ data: [], total: 0 });
        }
    }
}
async function load({ focusHeading = false, firstLoad = false } = {}) {
    const signal = nextSignal();
    const context = { query: state.query, emptyMessage: describeEmptyResult(state) };
    renderCatalogState(view, { status: 'loading' }, context);
    const result = await loadCatalog(service, state, signal);
    if (result === null) {
        return;
    }
    if (result.status === 'success' && result.data.page !== state.page) {
        state = { ...state, page: result.data.page };
        writeAddress('replace');
    }
    const update = () => {
        if (signal.aborted) {
            return;
        }
        renderResult(result, context);
        if (focusHeading) {
            heading.focus();
        }
    };
    if (firstLoad) {
        update();
    }
    else {
        await updateWithTransition(update);
    }
}
function navigate(next, mode, options) {
    state = next;
    writeAddress(mode);
    void load(options);
}
function applyForm(mode) {
    const next = readQueryFromForm(new FormData(form));
    if (writeCatalogQuery(next) !== writeCatalogQuery({ ...state, page: next.page })) {
        navigate(next, mode);
    }
}
const applySearch = debounce(() => applyForm('replace'), SEARCH_DELAY_MS);
function isSearchField(target) {
    return target instanceof HTMLInputElement && target.name === 'q';
}
form.addEventListener('input', (event) => {
    if (isSearchField(event.target)) {
        applySearch();
    }
});
form.addEventListener('change', (event) => {
    if (!isSearchField(event.target)) {
        applyForm('push');
    }
});
form.addEventListener('submit', (event) => {
    event.preventDefault();
    applyForm('replace');
});
form.addEventListener('reset', () => {
    const focusWasInEmptyBox = view.emptyBox.contains(document.activeElement);
    navigate({ ...DEFAULT_QUERY }, 'push');
    if (focusWasInEmptyBox) {
        searchInput.focus();
    }
});
pagination.addEventListener('click', (event) => {
    const page = readLinkTarget(event);
    if (page !== null) {
        event.preventDefault();
        navigate({ ...state, page }, 'push', { focusHeading: true });
    }
});
window.addEventListener('popstate', () => {
    const next = readCatalogQuery(new URLSearchParams(window.location.search));
    if (writeCatalogQuery(next) === writeCatalogQuery(state)) {
        return;
    }
    state = next;
    fillFilterForm(form, state);
    void load();
});
view.retryButton.addEventListener('click', () => {
    void load({ focusHeading: true });
});
list.addEventListener('click', (event) => {
    const result = handleCatalogClick(event, list);
    const id = result?.card.dataset.id;
    if (result?.action !== 'favorite' || id === undefined) {
        return;
    }
    if (result.button.getAttribute('aria-pressed') === 'true') {
        favorites.add(id);
    }
    else {
        favorites.delete(id);
    }
    counter.textContent = formatFavorites(favorites.size);
});
window.addEventListener('pageswap', rememberImage);
showNotice(requireElement('#notice', HTMLParagraphElement));
fillFilterForm(form, state);
writeAddress('replace');
void load({ firstLoad: true });
//# sourceMappingURL=main.js.map
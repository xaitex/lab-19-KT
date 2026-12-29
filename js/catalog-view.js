import { renderCatalog } from './catalog.js';
import { formatFound, formatFoundPage } from './format.js';
import { PER_PAGE } from './types/catalog-query.js';
export function createSkeletonCard() {
    const item = document.createElement('li');
    item.className = 'catalog__item skeleton';
    item.setAttribute('aria-hidden', 'true');
    const card = document.createElement('div');
    card.className = 'card skeleton__card';
    for (const part of ['image', 'title', 'badges', 'more', 'date', 'footer']) {
        const block = document.createElement('span');
        block.className = `skeleton__block skeleton__block--${part}`;
        card.append(block);
    }
    item.append(card);
    return item;
}
export function renderCatalogState(view, state, context) {
    view.emptyBox.hidden = true;
    view.errorBox.hidden = true;
    switch (state.status) {
        case 'loading':
            view.list.setAttribute('aria-busy', 'true');
            if (view.list.childElementCount === 0) {
                view.list.replaceChildren(...Array.from({ length: PER_PAGE }, createSkeletonCard));
            }
            view.status.textContent = 'Завантаження...';
            break;
        case 'success':
            view.list.removeAttribute('aria-busy');
            renderCatalog(view.list, state.data.data, view.template, {
                query: context.query,
                emptyMessage: 'На цій сторінці немає вправ з коректними даними.',
            });
            view.status.textContent = formatFoundPage(state.data);
            break;
        case 'empty':
            view.list.removeAttribute('aria-busy');
            view.list.replaceChildren();
            view.emptyText.textContent = context.emptyMessage;
            view.emptyBox.hidden = false;
            view.status.textContent = formatFound(0);
            break;
        case 'error':
            view.list.removeAttribute('aria-busy');
            view.list.replaceChildren();
            view.errorText.textContent = state.message;
            view.retryButton.hidden = !state.canRetry;
            view.errorBox.hidden = false;
            view.status.textContent = '';
            break;
        default: {
            const unreachable = state;
            throw new Error(`Невідомий стан ${String(unreachable)}`);
        }
    }
}
//# sourceMappingURL=catalog-view.js.map
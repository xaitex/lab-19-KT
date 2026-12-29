import { createCard } from './card.js';
import { requireElement } from './dom.js';
import { categoryLabel, levelLabel } from './format.js';
import { createHighlightedText } from './highlight.js';
const NO_DATA_MESSAGE = 'У каталозі ще немає жодної вправи.';
const FIRST_ROW_CARDS = 3;
export function describeEmptyResult(state) {
    const conditions = [];
    const query = state.query.trim();
    if (query !== '') {
        conditions.push(`за запитом «${query}»`);
    }
    if (state.category !== 'all') {
        conditions.push(`у категорії «${categoryLabel(state.category)}»`);
    }
    if (state.difficulty !== 'all') {
        conditions.push(`з рівнем «${levelLabel(state.difficulty)}»`);
    }
    if (state.baseOnly) {
        conditions.push('серед базових вправ');
    }
    if (conditions.length === 0) {
        return 'Вправ не знайдено.';
    }
    const text = `${conditions.join(' ')} вправ не знайдено.`;
    return text.charAt(0).toLocaleUpperCase('uk-UA') + text.slice(1);
}
export function createEmptyState(message, resetFormId = null) {
    const item = document.createElement('li');
    item.className = 'catalog__empty';
    const text = document.createElement('p');
    text.textContent = message;
    item.append(text);
    if (resetFormId !== null) {
        const button = document.createElement('button');
        button.className = 'button button--secondary';
        button.type = 'reset';
        button.setAttribute('form', resetFormId);
        button.textContent = 'Скинути фільтри';
        item.append(button);
    }
    return item;
}
export function renderCatalog(list, items, template, { query = '', emptyMessage = NO_DATA_MESSAGE, resetFormId = null } = {}) {
    if (items.length === 0) {
        list.replaceChildren(createEmptyState(emptyMessage, resetFormId));
        return 0;
    }
    const shown = new Map(Array.from(list.children, (child) => [child.querySelector('.card')?.id, child]));
    list.replaceChildren(...items.map((item, index) => {
        const card = createCard(item, template, index, index < FIRST_ROW_CARDS);
        requireElement('.card__link', HTMLAnchorElement, card).replaceChildren(...createHighlightedText(item.title, query));
        const kept = shown.get(`exercise-${item.id}`);
        if (kept === undefined) {
            return card;
        }
        kept.replaceChildren(...card.childNodes);
        kept.setAttribute('data-kept', '');
        return kept;
    }));
    return items.length;
}
//# sourceMappingURL=catalog.js.map
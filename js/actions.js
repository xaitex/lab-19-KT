import { requireElement } from './dom.js';
export const CARD_ACTIONS = ['favorite', 'toggle-description'];
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
export function toggleFavorite(button) {
    const pressed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!pressed));
}
export function toggleDescription(button, card) {
    const description = requireElement('.card__desc', HTMLElement, card);
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    description.hidden = expanded;
    requireElement('.card__action-label', HTMLSpanElement, button).textContent = expanded ? 'Показати опис' : 'Сховати опис';
}
function runAction(action, button, card) {
    switch (action) {
        case 'favorite':
            toggleFavorite(button);
            break;
        case 'toggle-description':
            toggleDescription(button, card);
            break;
        default: {
            const unreachable = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}
export function handleCatalogClick(event, list) {
    if (!(event.target instanceof Element)) {
        return null;
    }
    const button = event.target.closest('[data-action]');
    if (!(button instanceof HTMLButtonElement) || !list.contains(button)) {
        return null;
    }
    const card = button.closest('.card');
    const action = button.dataset.action;
    if (!(card instanceof HTMLElement) || !isCardAction(action)) {
        return null;
    }
    runAction(action, button, card);
    return { action, button, card };
}
//# sourceMappingURL=actions.js.map
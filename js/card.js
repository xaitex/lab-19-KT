import { requireElement } from './dom.js';
import { buildDetailsUrl, categoryLabel, formatDate, formatReps, levelLabel } from './format.js';
import { buildImagePath, buildSrcset, CARD_SIZES, IMAGE_WIDTHS } from './images.js';
import { setTransitionName } from './motion.js';
const MAX_STAGGER_INDEX = 8;
export function createCard(item, template, index, inFirstRow = false) {
    const fragment = document.importNode(template.content, true);
    const listItem = requireElement('.catalog__item', HTMLLIElement, fragment);
    const card = requireElement('.card', HTMLElement, listItem);
    const detailsUrl = buildDetailsUrl(item.id);
    listItem.style.setProperty('--index', String(Math.min(index, MAX_STAGGER_INDEX)));
    card.id = `exercise-${item.id}`;
    card.dataset.id = item.id;
    card.dataset.available = String(item.available);
    const link = requireElement('.card__link', HTMLAnchorElement, card);
    link.href = detailsUrl;
    link.textContent = item.title;
    const image = requireElement('.card__image', HTMLImageElement, card);
    image.loading = inFirstRow ? 'eager' : 'lazy';
    image.fetchPriority = inFirstRow ? 'high' : 'auto';
    image.width = 640;
    image.height = 480;
    image.sizes = CARD_SIZES;
    image.srcset = buildSrcset(item.image, IMAGE_WIDTHS);
    image.src = buildImagePath(item.image, 640);
    image.alt = item.imageAlt;
    setTransitionName(image, item.id);
    const category = requireElement('.card__category', HTMLParagraphElement, card);
    category.dataset.category = item.category;
    requireElement('.card__value', HTMLSpanElement, category).textContent = categoryLabel(item.category);
    const type = requireElement('.card__type data', HTMLDataElement, card);
    type.value = String(item.isBase);
    type.textContent = item.isBase ? 'Базова змагальна вправа' : 'Допоміжна силова вправа';
    requireElement('.card__status', HTMLParagraphElement, card).textContent = item.available ? 'Доступна в програмі' : 'Тимчасово недоступна';
    const description = requireElement('.card__desc', HTMLParagraphElement, card);
    description.id = `description-${item.id}`;
    requireElement('.card__value', HTMLSpanElement, description).textContent = item.description ?? '';
    requireElement('[data-action="toggle-description"]', HTMLButtonElement, card).setAttribute('aria-controls', description.id);
    const date = requireElement('.card__date time', HTMLTimeElement, card);
    date.dateTime = item.addedAt;
    date.textContent = formatDate(item.addedAt);
    const reps = requireElement('.card__reps data', HTMLDataElement, card);
    reps.value = String(item.reps);
    reps.textContent = formatReps(item.reps, item.sets);
    const level = requireElement('.card__level', HTMLParagraphElement, card);
    level.classList.add(`card__level--${item.difficulty}`);
    requireElement('.card__value', HTMLSpanElement, level).textContent = levelLabel(item.difficulty);
    requireElement('.card__details', HTMLAnchorElement, card).href = detailsUrl;
    for (const hint of card.querySelectorAll('.card__sr-title')) {
        hint.textContent = item.title;
    }
    return listItem;
}
//# sourceMappingURL=card.js.map
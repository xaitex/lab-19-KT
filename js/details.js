import { requireElement } from './dom.js';
import { categoryLabel, formatDate, formatIntensity, formatNumber, formatRange, formatReps, levelLabel, pluralize, MINUTE_FORMS, REPETITION_FORMS, SET_FORMS, } from './format.js';
import { buildImagePath, buildSrcset, SQUARE_WIDTHS, WIDE_WIDTHS } from './images.js';
import { setTransitionName } from './motion.js';
import { buildPageTitle, preventIndexing, PROJECT_NAME, updatePageMeta } from './page-meta.js';
import { buildExerciseJsonLd, renderJsonLd } from './structured-data.js';
const DEFAULT_HEADING = `Вправа з каталогу «${PROJECT_NAME}»`;
export function describeMissing(rawId) {
    if (rawId === null || rawId === '') {
        return 'В адресі сторінки не вказано ідентифікатор вправи. Оберіть вправу в каталозі.';
    }
    return `Вправи з ідентифікатором «${rawId}» немає в каталозі. Перевірте адресу або поверніться до каталогу.`;
}
export function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
function createCell(className, label, child) {
    const cell = document.createElement('td');
    cell.dataset.label = label;
    if (className !== '') {
        cell.className = className;
    }
    cell.append(child);
    return cell;
}
function createData(value, text) {
    const data = document.createElement('data');
    data.value = String(value);
    data.textContent = text;
    return data;
}
export function createProgramRow(level) {
    const row = document.createElement('tr');
    const header = document.createElement('th');
    header.scope = 'row';
    header.textContent = level.level;
    const rest = document.createElement('time');
    rest.dateTime = `PT${level.restMinutes}M`;
    rest.textContent = `${formatNumber(level.restMinutes)} ${pluralize(level.restMinutes, MINUTE_FORMS)}`;
    row.append(header, createCell('data-table__num', 'Робочі підходи', createData(level.sets, `${formatNumber(level.sets)} ${pluralize(level.sets, SET_FORMS)}`)), createCell('data-table__num', 'Повторення в підході', createData(level.repsTo, formatRange(level.repsFrom, level.repsTo, REPETITION_FORMS))), createCell('data-table__num', 'Інтенсивність (% від 1RM)', createData(level.intensityTo, formatIntensity(level.intensityFrom, level.intensityTo))), createCell('', 'Відпочинок', rest));
    return row;
}
export function renderDetails(container, item, template) {
    const fragment = document.importNode(template.content, true);
    const field = (name, type) => requireElement(`[data-field="${name}"]`, type, fragment);
    const description = requireElement('.details__description', HTMLElement, fragment);
    const paragraphs = item.biomechanics.length > 0 ? item.biomechanics : [item.description ?? 'Опису ще немає.'];
    for (const text of paragraphs) {
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        description.append(paragraph);
    }
    requireElement('.hero source[media]', HTMLSourceElement, fragment).srcset = buildSrcset(`${item.image}-wide`, WIDE_WIDTHS);
    requireElement('.hero source:not([media])', HTMLSourceElement, fragment).srcset = buildSrcset(`${item.image}-square`, SQUARE_WIDTHS);
    const image = requireElement('.hero img', HTMLImageElement, fragment);
    image.src = buildImagePath(`${item.image}-square`, 640);
    image.alt = item.imageAlt;
    setTransitionName(image, item.id);
    requireElement('.hero figcaption', HTMLElement, fragment).textContent = item.imageCaption;
    field('code', HTMLElement).textContent = item.code;
    field('category', HTMLElement).textContent = item.muscles === '' ? categoryLabel(item.category) : `${categoryLabel(item.category)} (${item.muscles})`;
    field('difficulty', HTMLElement).textContent = levelLabel(item.difficulty);
    const reps = field('reps', HTMLDataElement);
    reps.value = String(item.reps);
    reps.textContent = `${formatReps(item.reps, item.sets)} за тренування`;
    const date = field('addedAt', HTMLTimeElement);
    date.dateTime = item.addedAt;
    date.textContent = formatDate(item.addedAt);
    const base = field('isBase', HTMLDataElement);
    base.value = String(item.isBase);
    base.textContent = item.isBase ? 'Базова змагальна вправа (входить у триборство)' : 'Допоміжна силова вправа';
    field('available', HTMLElement).textContent = item.available ? 'Доступна в програмі' : 'Тимчасово недоступна';
    field('equipment', HTMLElement).textContent = item.equipment === '' ? 'Не вказано' : item.equipment;
    if (item.programLevels.length > 0) {
        requireElement('.data-table__caption', HTMLTableCaptionElement, fragment).textContent = `Параметри виконання вправи «${item.title}» за рівнями підготовки атлета`;
        requireElement('.data-table tbody', HTMLTableSectionElement, fragment).append(...item.programLevels.map(createProgramRow));
    }
    else {
        const message = document.createElement('p');
        message.textContent = 'Програму за рівнями для цієї вправи ще не складено.';
        requireElement('.table-scroll', HTMLDivElement, fragment).replaceWith(message);
    }
    container.replaceChildren(fragment);
}
export function renderNotFound(container, template, rawId) {
    const fragment = document.importNode(template.content, true);
    requireElement('.details__message', HTMLParagraphElement, fragment).textContent = describeMissing(rawId);
    container.replaceChildren(fragment);
}
export function renderBreadcrumbs(current, category, item) {
    if (item === null) {
        current.textContent = 'Позицію не знайдено';
        category.hidden = true;
        return;
    }
    current.textContent = item.title;
    const link = requireElement('a', HTMLAnchorElement, category);
    link.href = `index.html?${new URLSearchParams({ category: item.category })}`;
    link.textContent = categoryLabel(item.category);
    category.hidden = false;
}
export function renderDetailsPage(result, page) {
    switch (result.status) {
        case 'found': {
            const { item } = result;
            renderBreadcrumbs(page.crumbCurrent, page.crumbCategory, item);
            page.heading.textContent = item.title;
            page.lead.hidden = false;
            renderDetails(page.container, item, page.detailsTemplate);
            updatePageMeta(item);
            renderJsonLd(buildExerciseJsonLd(item));
            page.feedbackId.value = item.id;
            page.feedback.hidden = false;
            page.backBottom.hidden = false;
            break;
        }
        case 'not-found':
            renderBreadcrumbs(page.crumbCurrent, page.crumbCategory, null);
            page.heading.textContent = 'Позицію не знайдено';
            page.lead.hidden = true;
            renderNotFound(page.container, page.notFoundTemplate, result.id);
            document.title = buildPageTitle('Позицію не знайдено');
            preventIndexing();
            page.feedback.hidden = true;
            page.backBottom.hidden = true;
            break;
        default: {
            const unreachable = result;
            throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
        }
    }
}
export function showDetailsLoading(page) {
    page.heading.textContent = DEFAULT_HEADING;
    page.lead.hidden = false;
    page.status.textContent = 'Завантаження вправи...';
    page.container.setAttribute('aria-busy', 'true');
    page.feedback.hidden = true;
    page.backBottom.hidden = true;
}
export function finishDetailsLoading(page) {
    page.status.textContent = '';
    page.container.removeAttribute('aria-busy');
}
export function renderDetailsFailure(page) {
    page.heading.textContent = 'Не вдалося завантажити вправу';
    page.lead.hidden = true;
    page.container.replaceChildren();
    page.crumbCurrent.textContent = 'Помилка';
    page.backBottom.hidden = true;
    page.crumbCategory.hidden = true;
    document.title = buildPageTitle('Помилка завантаження');
    page.feedback.hidden = true;
}
//# sourceMappingURL=details.js.map
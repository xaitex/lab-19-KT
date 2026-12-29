import { parsePageNumber } from './catalog-query.js';
function createHint(text) {
    const hint = document.createElement('span');
    hint.className = 'visually-hidden';
    hint.textContent = text;
    return hint;
}
function createLink(content, href) {
    const link = document.createElement('a');
    link.className = 'pagination__link';
    link.href = href;
    link.append(...content);
    return link;
}
function createCurrent(page) {
    const current = document.createElement('span');
    current.className = 'pagination__link';
    current.setAttribute('aria-current', 'page');
    current.append(createHint('Сторінка '), String(page));
    return current;
}
export function renderPagination(nav, { page, pages }, buildHref) {
    nav.hidden = pages <= 1;
    const links = [];
    if (page > 1) {
        links.push(createLink(['Попередня', createHint(' сторінка')], buildHref(page - 1)));
    }
    for (let number = 1; number <= pages; number += 1) {
        links.push(number === page ? createCurrent(number) : createLink([createHint('Сторінка '), String(number)], buildHref(number)));
    }
    if (page < pages) {
        links.push(createLink(['Наступна', createHint(' сторінка')], buildHref(page + 1)));
    }
    const list = document.createElement('ul');
    list.className = 'pagination__list';
    list.append(...links.map((link) => {
        const item = document.createElement('li');
        item.append(link);
        return item;
    }));
    nav.replaceChildren(list);
}
export function readLinkTarget(event) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        return null;
    }
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    return link === null ? null : parsePageNumber(new URL(link.href).searchParams.get('page'));
}
//# sourceMappingURL=pagination-view.js.map
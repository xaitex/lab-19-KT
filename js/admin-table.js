import { buildDetailsUrl, categoryLabel, formatNumber } from './format.js';
function createCell(content, className = '') {
    const cell = document.createElement('td');
    if (className !== '') {
        cell.className = className;
    }
    cell.append(content);
    return cell;
}
function createLink(text, href, title) {
    const link = document.createElement('a');
    link.href = href;
    const hint = document.createElement('span');
    hint.className = 'visually-hidden';
    hint.textContent = ` «${title}»`;
    link.append(text, hint);
    return link;
}
function createRow(item) {
    const header = document.createElement('th');
    header.scope = 'row';
    header.textContent = item.title;
    const reps = document.createElement('data');
    reps.value = String(item.reps);
    reps.textContent = formatNumber(item.reps);
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(createLink('Редагувати', `admin-edit.html?${new URLSearchParams({ id: item.id })}`, item.title), createLink('Переглянути', buildDetailsUrl(item.id), item.title));
    const row = document.createElement('tr');
    row.append(header, createCell(categoryLabel(item.category)), createCell(reps, 'data-table__num'), createCell(item.isBase ? 'Базова' : 'Допоміжна'), createCell(actions));
    return row;
}
export function renderAdminTable(body, items) {
    body.replaceChildren(...items.map(createRow));
}
//# sourceMappingURL=admin-table.js.map
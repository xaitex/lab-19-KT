import { createCard } from './card.js';
import { formatDate } from './format.js';
export function createCommentItem(comment) {
    const item = document.createElement('li');
    item.className = 'comments__item';
    const article = document.createElement('article');
    article.className = 'comment';
    const title = document.createElement('h3');
    title.className = 'comment__author';
    title.textContent = `${comment.author}, оцінка ${comment.rating} з 5`;
    const text = document.createElement('p');
    text.className = 'comment__text';
    text.textContent = comment.text;
    const date = document.createElement('time');
    date.className = 'comment__date';
    date.dateTime = comment.createdAt;
    date.textContent = formatDate(comment.createdAt);
    article.append(title, text, date);
    item.append(article);
    return item;
}
export function describeComments(comments) {
    if (comments === null) {
        return 'Коментарі тимчасово недоступні';
    }
    return comments.length === 0 ? 'Коментарів поки немає' : '';
}
export function renderComments(view, comments) {
    view.status.textContent = describeComments(comments);
    view.status.hidden = view.status.textContent === '';
    view.list.replaceChildren(...(comments ?? []).map(createCommentItem));
    view.section.hidden = false;
}
export function renderRelated(view, items, template) {
    view.status.textContent = items.length === 0 ? 'Інших вправ на цю групу м\'язів з іншим рівнем складності поки немає' : '';
    view.status.hidden = items.length > 0;
    view.list.replaceChildren(...items.map((item, index) => createCard(item, template, index)));
    view.section.hidden = false;
}
//# sourceMappingURL=details-sections.js.map
import { finishDetailsLoading, renderDetailsFailure, renderDetailsPage, showDetailsLoading } from './details.js';
import { renderComments, renderRelated } from './details-sections.js';
export function renderDetailsState(view, state) {
    const { page } = view;
    view.errorBox.hidden = true;
    switch (state.status) {
        case 'loading':
            page.container.replaceChildren();
            view.comments.section.hidden = true;
            view.related.section.hidden = true;
            showDetailsLoading(page);
            break;
        case 'success':
            finishDetailsLoading(page);
            renderDetailsPage({ status: 'found', item: state.data.item }, page);
            renderComments(view.comments, state.data.comments);
            renderRelated(view.related, state.data.related, view.cardTemplate);
            break;
        case 'not-found':
            finishDetailsLoading(page);
            renderDetailsPage({ status: 'not-found', id: state.id }, page);
            break;
        case 'error':
            finishDetailsLoading(page);
            renderDetailsFailure(page);
            view.errorText.textContent = state.message;
            view.retryButton.hidden = !state.canRetry;
            view.errorBox.hidden = false;
            break;
        default: {
            const unreachable = state;
            throw new Error(`Невідомий стан ${String(unreachable)}`);
        }
    }
}
//# sourceMappingURL=details-view.js.map
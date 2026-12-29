import { handleCatalogClick } from './actions.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { readItemId } from './details.js';
import { loadDetails } from './details-loader.js';
import { renderDetailsState } from './details-view.js';
import { describeError } from './load-state.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { updateWithTransition } from './motion.js';
import { showNotice } from './notice.js';
import { createPreview, rememberImage } from './shared-image.js';
void getComputedStyle(document.documentElement).viewTransitionName;
const service = createService(readDataSource(new URL(window.location.href)), window.location.search);
const page = {
    heading: requireElement('#details-title', HTMLHeadingElement),
    lead: requireElement('.details__lead', HTMLParagraphElement),
    status: requireElement('#details-status', HTMLParagraphElement),
    container: requireElement('#details-content', HTMLDivElement),
    detailsTemplate: requireElement('#details-template', HTMLTemplateElement),
    notFoundTemplate: requireElement('#not-found-template', HTMLTemplateElement),
    crumbCurrent: requireElement('#bc-current', HTMLLIElement),
    crumbCategory: requireElement('#bc-category', HTMLLIElement),
    feedback: requireElement('#feedback', HTMLElement),
    feedbackId: requireElement('#feedback-exercise-id', HTMLInputElement),
    backBottom: requireElement('#back-bottom', HTMLParagraphElement),
};
const commentsView = {
    section: requireElement('#comments', HTMLElement),
    status: requireElement('#comments-status', HTMLParagraphElement),
    list: requireElement('#comments-list', HTMLUListElement),
};
const relatedView = {
    section: requireElement('#related', HTMLElement),
    status: requireElement('#related-status', HTMLParagraphElement),
    list: requireElement('#related-list', HTMLUListElement),
};
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const view = {
    page,
    comments: commentsView,
    related: relatedView,
    cardTemplate,
    errorBox: requireElement('#details-error', HTMLDivElement),
    errorText: requireElement('#details-error-text', HTMLParagraphElement),
    retryButton: requireElement('#details-retry', HTMLButtonElement),
};
async function openDetails() {
    const started = performance.now();
    const rawId = readItemId(window.location.search);
    if (rawId === null || rawId === '') {
        renderDetailsState(view, { status: 'not-found', id: rawId });
        return;
    }
    renderDetailsState(view, { status: 'loading' });
    const preview = createPreview(rawId);
    if (preview !== null) {
        page.container.append(preview);
    }
    try {
        const data = await loadDetails(service, rawId);
        const update = () => renderDetailsState(view, { status: 'success', data });
        if (preview === null) {
            update();
        }
        else {
            await document.activeViewTransition?.finished;
            await updateWithTransition(update);
        }
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            renderDetailsState(view, { status: 'not-found', id: error.id });
        }
        else {
            console.error(error);
            renderDetailsState(view, { status: 'error', ...describeError(error) });
        }
    }
    finally {
        console.log(`Завантаження сторінки деталей: ${Math.round(performance.now() - started)} мс`);
    }
}
view.retryButton.addEventListener('click', async () => {
    await openDetails();
    page.heading.focus();
});
relatedView.list.addEventListener('click', (event) => {
    handleCatalogClick(event, relatedView.list);
});
window.addEventListener('pageswap', rememberImage);
showNotice(requireElement('#notice', HTMLParagraphElement));
void openDetails();
//# sourceMappingURL=details-page.js.map
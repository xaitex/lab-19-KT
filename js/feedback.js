import { requireElement } from './dom.js';
import { formatDate, toLocalIsoDate, toLocalIsoDateTime } from './format.js';
import { FEEDBACK_DEPENDENTS_MAP, FEEDBACK_RULE_MAP, normalizeText } from './validators.js';
import { readText } from './form-values.js';
import { createFormValidation } from './form-validation.js';
const form = requireElement('#feedback-form', HTMLFormElement);
const summary = requireElement('#feedback-form-errors', HTMLDivElement);
const status = requireElement('#feedback-status', HTMLParagraphElement);
const trainingDate = requireElement('#fb-training-date', HTMLInputElement, form);
function getContext() {
    const now = toLocalIsoDateTime(new Date());
    return { today: toLocalIsoDate(new Date()), time: now.slice(11), values: { trainingDate: trainingDate.value } };
}
const validation = createFormValidation({
    form, rules: FEEDBACK_RULE_MAP, getContext, summary, dependents: FEEDBACK_DEPENDENTS_MAP,
});
form.noValidate = true;
form.addEventListener('input', validation.onInput);
form.addEventListener('change', validation.onChange);
form.addEventListener('focusout', validation.onFocusOut);
form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    if (!validation.validateAll()) {
        return;
    }
    const data = new FormData(form);
    const name = normalizeText(readText(data, 'name'));
    status.textContent = `Дякуємо, ${name}! Відгук з оцінкою ${readText(data, 'rating')} з 5 надіслано, тренування заплановано на ${formatDate(readText(data, 'trainingDate'))} о ${readText(data, 'trainingTime')}.`;
    form.reset();
});
form.addEventListener('reset', validation.reset);
summary.addEventListener('click', validation.onSummaryClick);
//# sourceMappingURL=feedback.js.map
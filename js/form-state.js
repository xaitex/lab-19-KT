export function setPending(form, pending) {
    if (pending) {
        form.setAttribute('aria-busy', 'true');
    }
    else {
        form.removeAttribute('aria-busy');
    }
    for (const element of form.elements) {
        if (element instanceof HTMLButtonElement) {
            element.disabled = pending;
        }
    }
}
export function showStatus(element, kind, text) {
    element.dataset.kind = kind;
    element.textContent = text;
}
export function clearStatus(element) {
    element.textContent = '';
}
//# sourceMappingURL=form-state.js.map
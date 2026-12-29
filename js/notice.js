export const NOTICES = {
    created: 'Вправу додано.',
    deleted: 'Вправу видалено.',
};
function isNotice(value) {
    return Object.hasOwn(NOTICES, value);
}
export function readNotice(params) {
    const value = params.get('notice');
    return value !== null && isNotice(value) ? value : null;
}
export function withNotice(href, notice) {
    const url = new URL(href, window.location.href);
    url.searchParams.set('notice', notice);
    return url.href;
}
export function showNotice(element) {
    const url = new URL(window.location.href);
    const notice = readNotice(url.searchParams);
    if (notice !== null) {
        element.textContent = NOTICES[notice];
    }
    if (url.searchParams.has('notice')) {
        url.searchParams.delete('notice');
        window.history.replaceState(null, '', url);
    }
}
//# sourceMappingURL=notice.js.map
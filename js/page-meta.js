import { SITE_URL } from './config.js';
import { requireElement } from './dom.js';
import { buildDetailsUrl } from './format.js';
export const PROJECT_NAME = 'Силовий Атлет';
export function buildPageTitle(heading) {
    return `${heading} \u2013 ${PROJECT_NAME}`;
}
export function buildMetaDescription(item) {
    return `${item.title}. ${item.description ?? 'Характеристики та програма підходів за рівнями підготовки.'}`;
}
export function setCanonical(href) {
    let link = document.head.querySelector('link[rel="canonical"]');
    if (link === null) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.append(link);
    }
    link.href = href;
}
export function updatePageMeta(item) {
    document.title = buildPageTitle(item.title);
    requireElement('meta[name="description"]', HTMLMetaElement).content = buildMetaDescription(item);
    setCanonical(buildDetailsUrl(item.id, SITE_URL));
}
export function preventIndexing() {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.append(robots);
}
//# sourceMappingURL=page-meta.js.map
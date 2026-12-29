import { requireElement } from './dom.js';
import { categoryLabel, formatAverage, formatNumber, formatStat, levelLabel } from './format.js';
import { LEVELS, MUSCLE_GROUPS } from './types/exercise.js';
function createStatItem(term, value) {
    const item = document.createElement('div');
    item.className = 'stats__item';
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.textContent = value;
    item.append(dt, dd);
    return item;
}
function createCountItems(keys, counts, label) {
    return keys.map((key) => createStatItem(label(key), formatNumber(counts[key])));
}
export function renderStats(panel, total, stats, byCategory, byDifficulty) {
    requireElement('[data-stats="summary"]', HTMLDListElement, panel).replaceChildren(createStatItem('Відібрано вправ', formatNumber(total)), createStatItem('На цій сторінці', formatNumber(stats.count)), createStatItem('Середній обсяг, повторень', formatStat(stats.average, formatAverage)), createStatItem('Найменший обсяг', formatStat(stats.min)), createStatItem('Найбільший обсяг', formatStat(stats.max)), createStatItem('Доступні в програмі', formatNumber(stats.available)));
    requireElement('[data-stats="categories"]', HTMLDListElement, panel)
        .replaceChildren(...createCountItems(MUSCLE_GROUPS, byCategory, categoryLabel));
    requireElement('[data-stats="levels"]', HTMLDListElement, panel)
        .replaceChildren(...createCountItems(LEVELS, byDifficulty, levelLabel));
}
//# sourceMappingURL=stats.js.map
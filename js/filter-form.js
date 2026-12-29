import { requireElement } from './dom.js';
import { readText } from './form-values.js';
import { isCategoryFilter, isDifficultyFilter, isSortKey } from './guards.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
export function readQueryFromForm(data) {
    const category = readText(data, 'category');
    const difficulty = readText(data, 'difficulty');
    const sort = readText(data, 'sort');
    return {
        query: readText(data, 'q'),
        category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
        difficulty: isDifficultyFilter(difficulty) ? difficulty : DEFAULT_QUERY.difficulty,
        sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
        baseOnly: readText(data, 'baseOnly') === 'true',
        page: DEFAULT_QUERY.page,
    };
}
function selectRadio(form, name, value) {
    const group = form.elements.namedItem(name);
    if (group instanceof RadioNodeList) {
        group.value = value;
    }
}
export function fillFilterForm(form, query) {
    requireElement('[name="q"]', HTMLInputElement, form).value = query.query;
    selectRadio(form, 'category', query.category);
    selectRadio(form, 'difficulty', query.difficulty);
    requireElement('[name="sort"]', HTMLSelectElement, form).value = query.sort;
    requireElement('[name="baseOnly"]', HTMLInputElement, form).checked = query.baseOnly;
}
//# sourceMappingURL=filter-form.js.map
import { normalize } from './collection.js';
import { isCategoryFilter, isDifficultyFilter, isSortKey } from './guards.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
const MAX_QUERY_LENGTH = 100;
export function parsePageNumber(raw) {
    return raw !== null && /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : DEFAULT_QUERY.page;
}
export function readCatalogQuery(params) {
    const query = params.get('q') ?? DEFAULT_QUERY.query;
    const category = params.get('category');
    const difficulty = params.get('difficulty');
    const sort = params.get('sort');
    return {
        query: query.length <= MAX_QUERY_LENGTH ? query : DEFAULT_QUERY.query,
        category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
        difficulty: isDifficultyFilter(difficulty) ? difficulty : DEFAULT_QUERY.difficulty,
        sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
        baseOnly: params.get('baseOnly') === 'true',
        page: parsePageNumber(params.get('page')),
    };
}
export function writeCatalogQuery(query, current = new URLSearchParams()) {
    const params = new URLSearchParams(current);
    const write = (name, value, initial) => {
        if (value === initial) {
            params.delete(name);
        }
        else {
            params.set(name, value);
        }
    };
    write('q', query.query, DEFAULT_QUERY.query);
    write('category', query.category, DEFAULT_QUERY.category);
    write('difficulty', query.difficulty, DEFAULT_QUERY.difficulty);
    write('sort', query.sort, DEFAULT_QUERY.sort);
    write('baseOnly', String(query.baseOnly), String(DEFAULT_QUERY.baseOnly));
    write('page', String(query.page), String(DEFAULT_QUERY.page));
    return params.toString();
}
const SORT_PARAMS = {
    'title-asc': 'title',
    'reps-asc': 'reps',
    'reps-desc': '-reps',
    'difficulty-asc': 'difficultyRank,title',
    'date-desc': '-addedAt',
};
export function buildWhere(query) {
    const where = {};
    if (query.category !== 'all') {
        where.category = { eq: query.category };
    }
    if (query.difficulty !== 'all') {
        where.difficulty = { eq: query.difficulty };
    }
    if (query.baseOnly) {
        where.isBase = { eq: true };
    }
    const needle = normalize(query.query);
    if (needle !== '') {
        where.or = [
            { title: { contains: needle } },
            { description: { contains: needle } },
        ];
    }
    return Object.keys(where).length === 0 ? null : where;
}
export function buildCatalogParams(query, perPage) {
    const params = {
        _sort: SORT_PARAMS[query.sort],
        _page: String(query.page),
        _per_page: String(perPage),
    };
    const where = buildWhere(query);
    if (where !== null) {
        params._where = JSON.stringify(where);
    }
    return params;
}
//# sourceMappingURL=catalog-query.js.map
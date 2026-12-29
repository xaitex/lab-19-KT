import { LEVELS } from './types/exercise.js';
export function normalize(text) {
    return text.trim().toLocaleLowerCase('uk-UA');
}
function matchesNeedle(item, needle) {
    return normalize(item.title).includes(needle)
        || (item.description !== null && normalize(item.description).includes(needle));
}
export function matchesQuery(item, query) {
    const needle = normalize(query);
    return needle === '' || matchesNeedle(item, needle);
}
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '') {
        return [...items];
    }
    return items.filter((item) => matchesNeedle(item, needle));
}
export function filterByCategory(items, category) {
    if (category === 'all') {
        return [...items];
    }
    return items.filter((item) => item.category === category);
}
export function filterByDifficulty(items, difficulty) {
    return difficulty === 'all' ? [...items] : items.filter((item) => item.difficulty === difficulty);
}
export function filterByBase(items, baseOnly) {
    return baseOnly ? items.filter((item) => item.isBase) : [...items];
}
const collator = new Intl.Collator('uk-UA');
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByRepsAsc(a, b) {
    return a.reps - b.reps;
}
export function compareByDifficultyAsc(a, b) {
    return LEVELS.indexOf(a.difficulty) - LEVELS.indexOf(b.difficulty) || compareByTitle(a, b);
}
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'reps-asc': compareByRepsAsc,
    'reps-desc': (a, b) => compareByRepsAsc(b, a),
    'difficulty-asc': compareByDifficultyAsc,
    'date-desc': compareByDateDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
export function applyFilters(items, query) {
    const found = filterByQuery(items, query.query);
    const inCategory = filterByCategory(found, query.category);
    const ofLevel = filterByDifficulty(inCategory, query.difficulty);
    return filterByBase(ofLevel, query.baseOnly).toSorted(getComparator(query.sort));
}
export function calculateStats(items) {
    const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, available: 0 };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        total: result.total + item.reps,
        min: Math.min(result.min, item.reps),
        max: Math.max(result.max, item.reps),
        available: result.available + (item.available ? 1 : 0),
    }), initial);
    return {
        count: acc.count,
        average: acc.count === 0 ? null : acc.total / acc.count,
        min: acc.count === 0 ? null : acc.min,
        max: acc.count === 0 ? null : acc.max,
        available: acc.available,
    };
}
function createEmptyCategoryCounts() {
    return { legs: 0, chest: 0, back: 0, shoulders: 0, core: 0, arms: 0 };
}
function createEmptyLevelCounts() {
    return { beginner: 0, intermediate: 0, advanced: 0 };
}
export function countByCategory(items) {
    const counts = createEmptyCategoryCounts();
    for (const item of items) {
        counts[item.category] += 1;
    }
    return counts;
}
export function countByDifficulty(items) {
    const counts = createEmptyLevelCounts();
    for (const item of items) {
        counts[item.difficulty] += 1;
    }
    return counts;
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function parseId(rawId) {
    return rawId !== null && /^[A-Za-z0-9_-]{1,64}$/.test(rawId) ? rawId : null;
}
export function lookupItem(items, rawId) {
    const id = parseId(rawId);
    const item = id === null ? undefined : findById(items, id);
    return item === undefined
        ? { status: 'not-found', id: rawId }
        : { status: 'found', item };
}
//# sourceMappingURL=collection.js.map
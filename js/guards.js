import { LEVELS, MUSCLE_GROUPS } from './types/exercise.js';
import { SORT_KEYS } from './types/catalog-query.js';
export function isMuscleGroup(value) {
    return MUSCLE_GROUPS.some((group) => group === value);
}
export function isLevel(value) {
    return LEVELS.some((level) => level === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isMuscleGroup(value);
}
export function isDifficultyFilter(value) {
    return value === 'all' || isLevel(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
//# sourceMappingURL=guards.js.map
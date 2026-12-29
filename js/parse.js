import { ParseError } from './errors.js';
import { isLevel, isMuscleGroup } from './guards.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isArrayOf(value, isItem) {
    if (!Array.isArray(value)) {
        return false;
    }
    const items = value;
    return items.every(isItem);
}
const isString = (value) => typeof value === 'string';
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const isInteger = (value) => Number.isInteger(value);
const isIsoDate = (value) => isString(value) && /^\d{4}-\d{2}-\d{2}$/.test(value);
export function isProgramLevel(value) {
    return isRecord(value)
        && isString(value.level)
        && isInteger(value.sets)
        && isInteger(value.repsFrom)
        && isInteger(value.repsTo)
        && isNumber(value.intensityFrom)
        && isNumber(value.intensityTo)
        && isNumber(value.restMinutes);
}
export function isExercise(value) {
    return isRecord(value)
        && isString(value.id)
        && isString(value.title)
        && isString(value.code)
        && isString(value.category) && isMuscleGroup(value.category)
        && isString(value.difficulty) && isLevel(value.difficulty)
        && isInteger(value.reps)
        && isInteger(value.sets)
        && isIsoDate(value.addedAt)
        && isString(value.image)
        && isString(value.imageAlt)
        && isString(value.imageCaption)
        && (value.description === null || isString(value.description))
        && isArrayOf(value.biomechanics, isString)
        && isString(value.muscles)
        && isString(value.equipment)
        && typeof value.isBase === 'boolean'
        && typeof value.available === 'boolean'
        && isArrayOf(value.programLevels, isProgramLevel);
}
export function isComment(value) {
    return isRecord(value)
        && isString(value.id)
        && isString(value.exerciseId)
        && isString(value.author)
        && isInteger(value.rating) && value.rating >= 1 && value.rating <= 5
        && isString(value.text)
        && isIsoDate(value.createdAt);
}
function parseJson(json) {
    try {
        return JSON.parse(json);
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
}
export function parseList(json, isItem) {
    const data = parseJson(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = parseJson(json);
    if (!isItem(data)) {
        throw new ParseError();
    }
    return data;
}
export function isPageResponse(value) {
    return isRecord(value)
        && isInteger(value.first)
        && (value.prev === null || isInteger(value.prev))
        && isInteger(value.pages)
        && isInteger(value.items)
        && Array.isArray(value.data);
}
export function parsePageResponse(value, isItem) {
    if (!isPageResponse(value)) {
        return null;
    }
    return {
        data: value.data.filter(isItem),
        page: value.prev === null ? value.first : value.prev + 1,
        pages: value.pages,
        total: value.items,
    };
}
export function parsePage(json, isItem) {
    const page = parsePageResponse(parseJson(json), isItem);
    if (page === null) {
        throw new ParseError();
    }
    return page;
}
//# sourceMappingURL=parse.js.map
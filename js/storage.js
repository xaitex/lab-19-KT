import { isRecord } from './parse.js';
export const FAVORITES_KEY = 'strength-athlete:favorites:v1';
export const RECORDS_KEY = 'strength-athlete:records:v1';
export const THEME_KEY = 'strength-athlete:theme:v1';
export const THEMES = ['system', 'light', 'dark'];
function parseJson(text) {
    if (text === null) {
        return null;
    }
    try {
        return JSON.parse(text);
    }
    catch {
        return null;
    }
}
function isStringArray(value) {
    return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
export function parseFavorites(text) {
    const data = parseJson(text);
    return isStringArray(data) ? new Set(data) : new Set();
}
export function serializeFavorites(ids) {
    return JSON.stringify([...ids].toSorted());
}
export function isRecordReps(value) {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}
export function parseRecords(text) {
    const data = parseJson(text);
    if (!isRecord(data)) {
        return new Map();
    }
    return new Map(Object.entries(data).filter((entry) => isRecordReps(entry[1])));
}
export function serializeRecords(records) {
    return JSON.stringify(Object.fromEntries([...records].toSorted(([a], [b]) => a.localeCompare(b))));
}
export function parseTheme(text) {
    return THEMES.find((theme) => theme === text) ?? 'system';
}
export function toggleId(ids, id) {
    const next = new Set(ids);
    if (!next.delete(id)) {
        next.add(id);
    }
    return next;
}
export function setRecord(records, id, reps) {
    const next = new Map(records);
    if (reps === null) {
        next.delete(id);
    }
    else {
        next.set(id, reps);
    }
    return next;
}
export function getStorage(kind) {
    try {
        return window[kind];
    }
    catch {
        return null;
    }
}
export function readItem(storage, key) {
    try {
        return storage?.getItem(key) ?? null;
    }
    catch {
        return null;
    }
}
export function writeItem(storage, key, value) {
    if (storage === null) {
        return false;
    }
    try {
        storage.setItem(key, value);
        return true;
    }
    catch {
        return false;
    }
}
export function loadFavorites(storage) {
    return parseFavorites(readItem(storage, FAVORITES_KEY));
}
export function saveFavorites(storage, ids) {
    return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}
export function loadRecords(storage) {
    return parseRecords(readItem(storage, RECORDS_KEY));
}
export function saveRecords(storage, records) {
    return writeItem(storage, RECORDS_KEY, serializeRecords(records));
}
export function loadTheme(storage) {
    return parseTheme(readItem(storage, THEME_KEY));
}
export function saveTheme(storage, theme) {
    return writeItem(storage, THEME_KEY, theme);
}
//# sourceMappingURL=storage.js.map
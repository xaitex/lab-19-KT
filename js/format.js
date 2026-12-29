export function buildDetailsUrl(id, base = window.location.href) {
    const url = new URL('details.html', base);
    url.searchParams.set('id', String(id));
    return url.href;
}
export function categoryLabel(category) {
    switch (category) {
        case 'legs':
            return 'Ноги та сідниці';
        case 'chest':
            return "Грудні м'язи";
        case 'back':
            return "М'язи спини";
        case 'shoulders':
            return 'Плечовий пояс';
        case 'core':
            return 'Кор та стабілізатори';
        case 'arms':
            return 'Руки (біцепс і трицепс)';
        default: {
            const unknownCategory = category;
            return String(unknownCategory);
        }
    }
}
export function levelLabel(level) {
    switch (level) {
        case 'beginner':
            return 'Початковий';
        case 'intermediate':
            return 'Середній';
        case 'advanced':
            return 'Високий';
        default: {
            const unknownLevel = level;
            return String(unknownLevel);
        }
    }
}
const numberFormat = new Intl.NumberFormat('uk-UA');
const dateFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeZone: 'UTC' });
const pluralRules = new Intl.PluralRules('uk-UA');
export const LIFT_FORMS = { one: 'підйом', few: 'підйоми', many: 'підйомів', other: 'підйому' };
export const SET_FORMS = { one: 'підхід', few: 'підходи', many: 'підходів', other: 'підходу' };
export const REPETITION_FORMS = { one: 'повторення', few: 'повторення', many: 'повторень', other: 'повторення' };
export const MINUTE_FORMS = { one: 'хвилина', few: 'хвилини', many: 'хвилин', other: 'хвилини' };
export const EXERCISE_FORMS = { one: 'вправа', few: 'вправи', many: 'вправ', other: 'вправи' };
export function formatNumber(value) {
    return numberFormat.format(value);
}
export function formatDate(isoDate) {
    return dateFormat.format(new Date(isoDate));
}
export function pluralize(count, forms) {
    const rule = pluralRules.select(count);
    switch (rule) {
        case 'one':
        case 'few':
        case 'many':
            return forms[rule];
        default:
            return forms.other;
    }
}
export function formatReps(reps, sets) {
    return `${formatNumber(reps)} ${pluralize(reps, LIFT_FORMS)} (${sets}×${reps / sets})`;
}
export function formatRange(from, to, forms) {
    const value = from === to ? formatNumber(to) : `${formatNumber(from)}-${formatNumber(to)}`;
    return `${value} ${pluralize(to, forms)}`;
}
export function formatIntensity(from, to) {
    if (to === 0) {
        return 'власна вага';
    }
    return from === to ? `${from} %` : `${from}-${to} %`;
}
export function formatFavorites(count) {
    return `У вибраному ${formatNumber(count)} ${pluralize(count, EXERCISE_FORMS)}`;
}
const averageFormat = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 });
export function formatAverage(value) {
    return averageFormat.format(value);
}
export function formatStat(value, formatter = formatNumber) {
    return value === null ? '-' : formatter(value);
}
export const FOUND_FORMS = { one: 'вправу', few: 'вправи', many: 'вправ', other: 'вправи' };
export function formatFound(found) {
    return `Знайдено ${formatNumber(found)} ${pluralize(found, FOUND_FORMS)}`;
}
export function formatFoundPage({ total, page, pages }) {
    return pages > 1 ? `${formatFound(total)}, сторінка ${formatNumber(page)} з ${formatNumber(pages)}` : formatFound(total);
}
const pad = (value) => String(value).padStart(2, '0');
export function toLocalIsoDate(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export function toLocalIsoDateTime(date) {
    return `${toLocalIsoDate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
const dateTimeFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeStyle: 'short' });
export function formatDateTime(localIsoDateTime) {
    return dateTimeFormat.format(new Date(localIsoDateTime));
}
//# sourceMappingURL=format.js.map
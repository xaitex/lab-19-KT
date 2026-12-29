import { readText, parseOptionalNumber } from './form-values.js';
import { isFormField } from './form-fields.js';
import { isLevel, isMuscleGroup } from './guards.js';
import { normalizeText } from './validators.js';
function optionalText(data, name) {
    const text = normalizeText(readText(data, name));
    return text === '' ? null : text;
}
function requiredInteger(data, name) {
    const value = parseOptionalNumber(readText(data, name));
    return value !== null && Number.isInteger(value) ? value : null;
}
export function formDataToItem(data) {
    const category = readText(data, 'category');
    if (!isMuscleGroup(category)) {
        return { ok: false, field: 'category' };
    }
    const difficulty = readText(data, 'difficulty');
    if (!isLevel(difficulty)) {
        return { ok: false, field: 'difficulty' };
    }
    const sets = requiredInteger(data, 'sets');
    if (sets === null) {
        return { ok: false, field: 'sets' };
    }
    const reps = requiredInteger(data, 'reps');
    if (reps === null) {
        return { ok: false, field: 'reps' };
    }
    return {
        ok: true,
        item: {
            title: normalizeText(readText(data, 'title')),
            code: readText(data, 'code').trim(),
            category,
            difficulty,
            sets,
            reps,
            addedAt: readText(data, 'addedAt'),
            description: optionalText(data, 'description'),
            isBase: data.has('isBase'),
        },
    };
}
export function describeParseError(field) {
    switch (field) {
        case 'category':
        case 'difficulty':
            return 'Значення не належить до переліку моделі: оберіть варіант зі списку ще раз';
        case 'sets':
        case 'reps':
            return 'Введіть ціле число';
        default:
            return 'Значення поля не вдалося перетворити на дані моделі';
    }
}
const FORM_FIELDS = ['id', 'title', 'code', 'category', 'difficulty', 'sets', 'reps', 'addedAt', 'description', 'isBase'];
export function fillForm(form, item) {
    for (const name of FORM_FIELDS) {
        const element = form.elements.namedItem(name);
        const value = item[name];
        if (element instanceof RadioNodeList) {
            element.value = String(value);
        }
        else if (element instanceof HTMLInputElement && element.type === 'checkbox') {
            element.checked = value === true;
        }
        else if (element !== null && isFormField(element)) {
            element.value = value === null ? '' : String(value);
        }
    }
}
//# sourceMappingURL=form-data.js.map
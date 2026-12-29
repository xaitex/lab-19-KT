import { isLevel } from './guards.js';
const OPTIONAL_HINT = 'Необов\'язкове. Якщо заповнюєте, від 20 до 1000 символів. Для рівня «Високий» обов\'язкове і довше за 50 символів.';
const REQUIRED_HINT = 'Обов\'язкове для рівня «Високий»: опишіть техніку довше за 50 символів (не більше 1000).';
export function readSelectedLevel(form) {
    const group = form.elements.namedItem('difficulty');
    const value = group instanceof RadioNodeList ? group.value : '';
    return isLevel(value) ? value : null;
}
export function describeDescriptionHint(level) {
    return level === 'advanced' ? REQUIRED_HINT : OPTIONAL_HINT;
}
function toggleField({ field, openButton }, visible) {
    field.hidden = !visible;
    openButton.hidden = visible;
}
export function updateDescriptionRequirement(level, view) {
    view.input.required = level === 'advanced';
    view.hint.textContent = describeDescriptionHint(level);
    toggleField(view, view.input.required || view.input.value !== '');
}
export function openDescription(view) {
    toggleField(view, true);
    view.input.focus();
}
export function isDifficultyRadio(target) {
    return target instanceof HTMLInputElement && target.type === 'radio' && target.name === 'difficulty';
}
//# sourceMappingURL=description-requirement.js.map
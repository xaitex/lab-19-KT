export function requireElement(selector, type, root = document) {
    const element = root.querySelector(selector);
    if (!(element instanceof type)) {
        throw new Error(`Не знайдено елемент ${selector} потрібного типу (${type.name})`);
    }
    return element;
}
//# sourceMappingURL=dom.js.map
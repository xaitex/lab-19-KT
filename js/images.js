export const IMAGE_WIDTHS = [320, 480, 640, 960];
export const WIDE_WIDTHS = [480, 960, 1440];
export const SQUARE_WIDTHS = [320, 640, 720, 960];
export const CARD_SIZES = [
    '(width >= 72rem) 14.25rem',
    '(width >= 64rem) calc(50vw - 12rem)',
    '(width >= 54rem) calc(33vw - 3rem)',
    '(width >= 36rem) calc(50vw - 3.5rem)',
    'calc(100vw - 4rem)',
].join(', ');
export function buildImagePath(id, width) {
    return `images/${encodeURIComponent(id)}-${width}.webp`;
}
export function buildSrcset(id, widths) {
    return widths.map((width) => `${buildImagePath(id, width)} ${width}w`).join(', ');
}
//# sourceMappingURL=images.js.map
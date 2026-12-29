import { setTransitionName } from './motion.js';
const keyOf = (id) => `image:${id}`;
export function rememberImage({ activation }) {
    const address = activation?.entry?.url ?? null;
    const id = address === null ? null : new URL(address).searchParams.get('id');
    if (id === null) {
        return;
    }
    const image = document.querySelector(`#exercise-${CSS.escape(id)} .card__image`);
    if (image instanceof HTMLImageElement && image.currentSrc !== '') {
        sessionStorage.setItem(keyOf(id), image.currentSrc);
    }
}
export function createPreview(id) {
    let src = null;
    try {
        src = sessionStorage.getItem(keyOf(id));
    }
    catch {
    }
    if (src === null) {
        return null;
    }
    const image = document.createElement('img');
    image.src = src;
    image.className = 'details__preview';
    image.alt = '';
    image.width = 640;
    image.height = 480;
    setTransitionName(image, id);
    return image;
}
//# sourceMappingURL=shared-image.js.map
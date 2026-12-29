// Зображення, яке «перелітає» з картки на сторінку деталей (ЛР18). Новий стан переходу браузер
// знімає до першого кадру сторінки, а вправа приходить з сервісу пізніше: імені на головному
// зображенні тоді ще немає. Тому сторінка, яку залишають, запам'ятовує показане зображення,
// а сторінка деталей малює його одразу, на час завантаження
import { setTransitionName } from './motion.js';

const keyOf = (id: string): string => `image:${id}`;

// Обробник pageswap: подія є лише в браузерах з переходами між сторінками. entry дорівнює null,
// коли відкривають чужий сайт
export function rememberImage({ activation }: PageSwapEvent): void {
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

// Зображення з картки або null (сторінку відкрито напряму чи сховище недоступне).
// alt порожній: про завантаження повідомляє статус, а опис матиме головне зображення
export function createPreview(id: string): HTMLImageElement | null {
  let src: string | null = null;
  try {
    src = sessionStorage.getItem(keyOf(id));
  } catch {
    // сховище заборонено налаштуваннями браузера: сторінка працює без зображення з картки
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

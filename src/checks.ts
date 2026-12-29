// Перевірки модуля motion.ts без браузера (ЛР18). Запуск: npm run checks.
// window і document замінено підробками лише з тим, що читає модуль. setTransitionName потребує
// справжніх CSS.escape і element.style, тому її перевірено в консолі браузера (docs/experiments-lr18.md)
import { canUseViewTransitions, prefersReducedMotion, updateWithTransition } from './motion.js';

let count = 0;
let failed = 0;
function check(condition: boolean, name: string): void {
  count += 1;
  failed += condition ? 0 : 1;
  console.log(`${condition ? 'OK ' : 'ERR'} ${count}. ${name}`);
}

interface FakePage {
  queries: string[];
  started: number;
  finish: () => void;   // завершує анімацію підробленого переходу
}

// reduce - налаштування «зменшити рух», supported - чи є в браузері startViewTransition
function fakePage(reduce: boolean, supported: boolean): FakePage {
  const { promise: finished, resolve } = Promise.withResolvers<void>();
  const page: FakePage = { queries: [], started: 0, finish: resolve };
  const matchMedia = (query: string): { matches: boolean } => {
    page.queries.push(query);
    return { matches: reduce };
  };
  const startViewTransition = (update: () => void): { finished: Promise<void> } => {
    page.started += 1;
    update();
    return { finished };
  };
  Object.assign(globalThis, { window: { matchMedia }, document: supported ? { startViewTransition } : {} });
  return page;
}

function checkSupport(): void {
  const page = fakePage(true, true);
  check(prefersReducedMotion(), 'prefersReducedMotion: true, коли медіазапит виконується');
  check(page.queries[0] === '(prefers-reduced-motion: reduce)', 'prefersReducedMotion: перевіряється саме prefers-reduced-motion: reduce');
  check(!canUseViewTransitions(), 'canUseViewTransitions: false для зменшеного руху, хоча браузер переходи підтримує');
  fakePage(false, true);
  check(!prefersReducedMotion(), 'prefersReducedMotion: false без налаштування');
  check(canUseViewTransitions(), 'canUseViewTransitions: true, коли є підтримка й рух дозволено');
  fakePage(false, false);
  check(!canUseViewTransitions(), 'canUseViewTransitions: false у браузері без startViewTransition');
}

async function checkUpdate(): Promise<void> {
  for (const [reduce, supported, name] of [[false, false, 'без підтримки'], [true, true, 'зі зменшеним рухом']] as const) {
    const page = fakePage(reduce, supported);
    let updates = 0;
    const done = updateWithTransition(() => { updates += 1; });
    check(updates === 1 && page.started === 0, `updateWithTransition ${name}: оновлення виконано одразу й один раз, без переходу`);
    await done;
  }

  const page = fakePage(false, true);
  let updates = 0;
  let settled = false;
  const done = updateWithTransition(() => { updates += 1; }).then(() => { settled = true; });
  await Promise.resolve();
  check(updates === 1 && page.started === 1, 'updateWithTransition з підтримкою: оновлення виконує startViewTransition, один раз');
  check(!settled, 'updateWithTransition з підтримкою: проміс чекає завершення анімації');
  page.finish();
  await done;
  check(settled, 'updateWithTransition з підтримкою: проміс виконано після transition.finished');

  fakePage(false, false);
  const rejected = await updateWithTransition(() => { throw new Error('збій рендеру'); }).then(() => false, () => true);
  check(rejected, 'updateWithTransition: помилка оновлення не губиться, проміс відхиляється');
}

checkSupport();
await checkUpdate();
console.log(`Перевірок: ${count}, помилок: ${failed}`);
if (failed > 0) {
  throw new Error('Є невиконані перевірки');
}

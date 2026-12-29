// Затримка на основі промісу з підтримкою скасування.
// Три гілки: скасовано ще до запуску; таймер спрацював (обробник abort більше не потрібен
// і знімається); скасовано під час очікування (таймер зупиняється, проміс відхиляється
// з причиною скасування signal.reason)
export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted === true) {
      reject(signal.reason);
      return;
    }
    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort);
      resolve();
    }, ms);
    function handleAbort(): void {
      clearTimeout(timerId);
      reject(signal?.reason);
    }
    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}

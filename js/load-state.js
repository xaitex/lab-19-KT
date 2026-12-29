import { HttpError, isTimeoutError, NetworkError, NotFoundError, ParseError } from './errors.js';
export function describeError(error) {
    if (error instanceof NotFoundError) {
        return { message: 'Вправу не знайдено.', canRetry: false };
    }
    if (error instanceof NetworkError) {
        return { message: 'Немає з\'єднання із сервером. Перевірте мережу.', canRetry: true };
    }
    if (isTimeoutError(error)) {
        return { message: 'Сервер не відповідає. Спробуйте ще раз трохи згодом.', canRetry: true };
    }
    if (error instanceof HttpError && (error.status >= 500 || error.status === 429)) {
        return { message: 'Сервер тимчасово недоступний.', canRetry: true };
    }
    if (error instanceof HttpError) {
        return { message: 'Сервер відхилив запит. Оновіть сторінку або поверніться до каталогу.', canRetry: false };
    }
    if (error instanceof ParseError) {
        return { message: 'Сервер повернув некоректні дані.', canRetry: false };
    }
    return { message: 'Не вдалося виконати запит. Спробуйте ще раз.', canRetry: true };
}
export function toErrorState(error) {
    return { status: 'error', ...describeError(error) };
}
export function toPageState(page) {
    return page.total === 0 ? { status: 'empty' } : { status: 'success', data: page };
}
//# sourceMappingURL=load-state.js.map
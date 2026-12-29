import { REQUEST_TIMEOUT_MS } from './config.js';
import { delay } from './delay.js';
import { HttpError, isTimeoutError, NetworkError } from './errors.js';
import { withTimeout } from './latest-request.js';
export const DEFAULT_RETRY = Object.freeze({ attempts: 3, baseDelayMs: 500 });
export function isRetryable(error, signal) {
    if (signal?.aborted === true) {
        return false;
    }
    if (error instanceof NetworkError) {
        return true;
    }
    if (error instanceof HttpError) {
        return error.status >= 500 || error.status === 429;
    }
    return isTimeoutError(error);
}
export function backoffDelay(attempt, baseDelayMs, random = Math.random) {
    const exponential = baseDelayMs * 2 ** (attempt - 1);
    return Math.round(exponential / 2 + random() * (exponential / 2));
}
export async function retry(operation, options) {
    for (let attempt = 1;; attempt += 1) {
        try {
            return await operation(attempt);
        }
        catch (error) {
            if (attempt >= options.attempts || !isRetryable(error, options.signal)) {
                throw error;
            }
            const pause = backoffDelay(attempt, options.baseDelayMs, options.random);
            await delay(pause, options.signal);
        }
    }
}
export function withRetry(service, options = DEFAULT_RETRY, timeoutMs = REQUEST_TIMEOUT_MS) {
    const attemptSignal = (signal) => (signal === undefined ? AbortSignal.timeout(timeoutMs) : withTimeout(signal, timeoutMs));
    function run(call, signal) {
        return retry(() => call(attemptSignal(signal)), { ...options, signal });
    }
    function runOnce(call, signal) {
        return call(attemptSignal(signal));
    }
    return {
        getItems: (signal) => run((s) => service.getItems(s), signal),
        getItem: (id, signal) => run((s) => service.getItem(id, s), signal),
        getItemsByCategory: (category, signal) => run((s) => service.getItemsByCategory(category, s), signal),
        getRelatedItems: (item, signal) => run((s) => service.getRelatedItems(item, s), signal),
        searchItems: (query, signal) => run((s) => service.searchItems(query, s), signal),
        getComments: (itemId, signal) => run((s) => service.getComments(itemId, s), signal),
        getPage: (query, signal) => run((s) => service.getPage(query, s), signal),
        createItem: (item, signal) => runOnce((s) => service.createItem(item, s), signal),
        updateItem: (id, patch, signal) => runOnce((s) => service.updateItem(id, patch, s), signal),
        deleteItem: (id, signal) => runOnce((s) => service.deleteItem(id, s), signal),
    };
}
//# sourceMappingURL=retry.js.map
import { buildCatalogParams } from './catalog-query.js';
import { normalize } from './collection.js';
import { HttpError, isAbortError, NetworkError, NotFoundError } from './errors.js';
import { isComment, isExercise, parseList, parseOne, parsePage } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
import { LEVELS } from './types/exercise.js';
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
    const needle = normalize(query);
    if (needle === '') {
        return {};
    }
    const where = {
        or: [
            { title: { contains: needle } },
            { description: { contains: needle } },
        ],
    };
    return { _where: JSON.stringify(where) };
}
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body === undefined) {
        return { method, headers, signal };
    }
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}
export async function requestText(fetchFn, url, init) {
    let response;
    try {
        response = await fetchFn(url, init);
    }
    catch (error) {
        if (isAbortError(error)) {
            throw error;
        }
        throw new NetworkError({ cause: error });
    }
    if (!response.ok) {
        throw new HttpError(response.status, url.pathname);
    }
    return response.text();
}
function withRank(fields) {
    return fields.difficulty === undefined
        ? fields
        : { ...fields, difficultyRank: LEVELS.indexOf(fields.difficulty) };
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const text = await requestText(fetchFn, buildUrl(baseUrl, path, params), createRequestInit('GET', undefined, signal));
        return parseList(text, isItem);
    }
    async function requestExercise(id, init, params = {}) {
        try {
            return await requestText(fetchFn, buildUrl(baseUrl, `exercises/${encodeURIComponent(id)}`, params), init);
        }
        catch (error) {
            if (error instanceof HttpError && error.status === 404) {
                throw new NotFoundError(id);
            }
            throw error;
        }
    }
    return {
        getItems(signal) {
            return getList('exercises', {}, isExercise, signal);
        },
        async getItem(id, signal) {
            return parseOne(await requestExercise(id, createRequestInit('GET', undefined, signal)), isExercise);
        },
        getItemsByCategory(category, signal) {
            return getList('exercises', { category }, isExercise, signal);
        },
        getRelatedItems(item, signal) {
            const params = { category: item.category, 'difficulty:ne': item.difficulty, 'id:ne': item.id };
            return getList('exercises', params, isExercise, signal);
        },
        searchItems(query, signal) {
            return getList('exercises', buildSearchParams(query), isExercise, signal);
        },
        getComments(itemId, signal) {
            return getList('comments', { exerciseId: itemId }, isComment, signal);
        },
        async getPage(query, signal) {
            const url = buildUrl(baseUrl, 'exercises', buildCatalogParams(query, PER_PAGE));
            return parsePage(await requestText(fetchFn, url, createRequestInit('GET', undefined, signal)), isExercise);
        },
        async createItem(item, signal) {
            const url = buildUrl(baseUrl, 'exercises');
            return parseOne(await requestText(fetchFn, url, createRequestInit('POST', withRank(item), signal)), isExercise);
        },
        async updateItem(id, patch, signal) {
            return parseOne(await requestExercise(id, createRequestInit('PATCH', withRank(patch), signal)), isExercise);
        },
        async deleteItem(id, signal) {
            await requestExercise(id, createRequestInit('DELETE', undefined, signal), { _dependent: 'comments' });
        },
    };
}
//# sourceMappingURL=http-service.js.map
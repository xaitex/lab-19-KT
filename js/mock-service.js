import { applyFilters, filterByQuery, findById, parseId } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { paginate } from './paginate.js';
import { isComment, isExercise, parseList, parseOne } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
export const DEFAULT_MOCK_OPTIONS = Object.freeze({
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
    createId: () => crypto.randomUUID(),
});
function pickDelay(options) {
    return Math.round(options.minDelayMs + options.random() * (options.maxDelayMs - options.minDelayMs));
}
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
export function createMockService(initialItems, initialComments, options = DEFAULT_MOCK_OPTIONS) {
    let items = [...initialItems];
    let comments = [...initialComments];
    return {
        async getItems(signal) {
            return parseList(await respond(items, options, signal), isExercise);
        },
        async getItem(id, signal) {
            const validId = parseId(id);
            const item = validId === null ? undefined : findById(items, validId);
            const json = await respond(item ?? null, options, signal);
            if (item === undefined) {
                throw new NotFoundError(id);
            }
            return parseOne(json, isExercise);
        },
        async getItemsByCategory(category, signal) {
            return parseList(await respond(items.filter((item) => item.category === category), options, signal), isExercise);
        },
        async getRelatedItems(item, signal) {
            const related = items.filter((other) => other.category === item.category
                && other.difficulty !== item.difficulty && other.id !== item.id);
            return parseList(await respond(related, options, signal), isExercise);
        },
        async searchItems(query, signal) {
            return parseList(await respond(filterByQuery(items, query), options, signal), isExercise);
        },
        async getComments(itemId, signal) {
            const validId = parseId(itemId);
            const found = comments.filter((comment) => comment.exerciseId === validId);
            return parseList(await respond(found, options, signal), isComment);
        },
        async getPage(query, signal) {
            const page = paginate(applyFilters(items, query), query.page, PER_PAGE);
            return { ...page, data: parseList(await respond(page.data, options, signal), isExercise) };
        },
        async createItem(newItem, signal) {
            const item = { ...newItem, id: options.createId() };
            const json = await respond(item, options, signal);
            items = [...items, item];
            return parseOne(json, isExercise);
        },
        async updateItem(id, patch, signal) {
            await respond(null, options, signal);
            const item = findById(items, id);
            if (item === undefined) {
                throw new NotFoundError(id);
            }
            const updated = { ...item, ...patch };
            items = items.map((other) => (other.id === id ? updated : other));
            return parseOne(JSON.stringify(updated), isExercise);
        },
        async deleteItem(id, signal) {
            await respond(null, options, signal);
            if (findById(items, id) === undefined) {
                throw new NotFoundError(id);
            }
            items = items.filter((item) => item.id !== id);
            comments = comments.filter((comment) => comment.exerciseId !== id);
        },
    };
}
function readNumberParam(params, name) {
    const raw = params.get(name);
    if (raw === null || raw.trim() === '') {
        return null;
    }
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
}
export function readMockOptions(search) {
    const params = new URLSearchParams(search);
    const options = { ...DEFAULT_MOCK_OPTIONS };
    const fixed = readNumberParam(params, 'delay');
    if (fixed !== null && fixed >= 0) {
        options.minDelayMs = fixed;
        options.maxDelayMs = fixed;
    }
    else {
        const min = readNumberParam(params, 'minDelay');
        const max = readNumberParam(params, 'maxDelay');
        if (min !== null && max !== null && min >= 0 && max >= min) {
            options.minDelayMs = min;
            options.maxDelayMs = max;
        }
    }
    const failureRate = readNumberParam(params, 'failureRate');
    if (failureRate !== null && failureRate >= 0 && failureRate <= 1) {
        options.failureRate = failureRate;
    }
    return options;
}
//# sourceMappingURL=mock-service.js.map
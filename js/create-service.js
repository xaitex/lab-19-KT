import { comments } from './comments-data.js';
import { API_BASE_URL } from './config.js';
import { exercises } from './data.js';
import { createHttpService } from './http-service.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { withRetry } from './retry.js';
export function createService(source, search = '') {
    const service = source === 'api'
        ? createHttpService(API_BASE_URL)
        : createMockService(exercises, comments, readMockOptions(search));
    return withRetry(service);
}
//# sourceMappingURL=create-service.js.map
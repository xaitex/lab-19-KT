export const API_BASE_URL = 'http://localhost:3000/';
export const SITE_URL = 'https://xaitex.github.io/lab-18-KT/';
export const REQUEST_TIMEOUT_MS = 5000;
export function readDataSource(url) {
    const source = url.searchParams.get('source');
    if (source === 'api' || source === 'mock') {
        return source;
    }
    return url.hostname === 'localhost' || url.hostname === '127.0.0.1' ? 'api' : 'mock';
}
//# sourceMappingURL=config.js.map
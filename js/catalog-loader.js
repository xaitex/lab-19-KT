import { toErrorState, toPageState } from './load-state.js';
export async function loadCatalog(service, query, signal) {
    try {
        return toPageState(await service.getPage(query, signal));
    }
    catch (error) {
        if (signal.aborted) {
            return null;
        }
        console.error(error);
        return toErrorState(error);
    }
}
//# sourceMappingURL=catalog-loader.js.map
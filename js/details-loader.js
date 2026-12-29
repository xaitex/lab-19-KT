export const RELATED_LIMIT = 3;
export function selectRelated(item, sameCategory) {
    return sameCategory
        .filter((other) => other.id !== item.id && other.difficulty !== item.difficulty)
        .slice(0, RELATED_LIMIT);
}
export async function loadDetails(service, id, signal) {
    const [itemResult, commentsResult] = await Promise.allSettled([
        service.getItem(id, signal),
        service.getComments(id, signal),
    ]);
    if (itemResult.status === 'rejected') {
        throw itemResult.reason;
    }
    const item = itemResult.value;
    const related = await service.getRelatedItems(item, signal);
    return {
        item,
        comments: commentsResult.status === 'fulfilled' ? commentsResult.value : null,
        related: selectRelated(item, related),
    };
}
//# sourceMappingURL=details-loader.js.map
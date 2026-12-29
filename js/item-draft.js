const DEFAULT_FIELDS = {
    image: 'default',
    imageAlt: 'Ряди гантелей на стійках у залі для силового тренування',
    imageCaption: '',
    biomechanics: [],
    muscles: '',
    equipment: '',
    available: true,
    programLevels: [],
};
export function toNewExercise(draft) {
    return { ...DEFAULT_FIELDS, ...draft };
}
export function mergeDraft(original, draft) {
    const { id, ...fields } = original;
    return { ...fields, ...draft };
}
//# sourceMappingURL=item-draft.js.map
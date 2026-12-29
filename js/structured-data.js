import { SITE_URL } from './config.js';
import { categoryLabel, buildDetailsUrl, formatIntensity, formatNumber, pluralize, MINUTE_FORMS, SET_FORMS } from './format.js';
import { buildImagePath } from './images.js';
function buildLevelPlan(level) {
    return {
        '@type': 'ExercisePlan',
        name: level.level,
        repetitions: { '@type': 'QuantitativeValue', minValue: level.repsFrom, maxValue: level.repsTo },
        intensity: `${formatIntensity(level.intensityFrom, level.intensityTo)} від 1RM`,
        restPeriods: `${formatNumber(level.restMinutes)} ${pluralize(level.restMinutes, MINUTE_FORMS)}`,
        additionalVariable: `${formatNumber(level.sets)} ${pluralize(level.sets, SET_FORMS)}`,
    };
}
export function buildExerciseJsonLd(item) {
    return {
        '@context': 'https://schema.org',
        '@type': 'ExercisePlan',
        name: item.title,
        description: item.description ?? undefined,
        url: buildDetailsUrl(item.id, SITE_URL),
        image: new URL(buildImagePath(`${item.image}-wide`, 960), SITE_URL).href,
        inLanguage: 'uk',
        datePublished: item.addedAt,
        exerciseType: item.isBase ? 'Базова змагальна вправа' : 'Допоміжна силова вправа',
        associatedAnatomy: { '@type': 'AnatomicalStructure', name: item.muscles === '' ? categoryLabel(item.category) : item.muscles },
        repetitions: item.reps,
        hasPart: item.programLevels.map(buildLevelPlan),
    };
}
export function renderJsonLd(data) {
    let script = document.head.querySelector('script[type="application/ld+json"]');
    if (script === null) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        document.head.append(script);
    }
    script.textContent = JSON.stringify(data);
}
//# sourceMappingURL=structured-data.js.map
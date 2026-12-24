export const KM_PER_MILE = 1.609344;
export const LITERS_PER_US_GALLON = 3.785411784;
export const LITERS_PER_IMPERIAL_GALLON = 4.54609;
export function toCanonicalDistanceKm(val, unit) {
    if (unit === 'mi')
        return val * KM_PER_MILE;
    return val;
}
export function fromCanonicalDistanceKm(val, unit) {
    if (unit === 'mi')
        return val / KM_PER_MILE;
    return val;
}
export function toCanonicalLiters(val, unit) {
    if (unit === 'us_gallon')
        return val * LITERS_PER_US_GALLON;
    if (unit === 'imperial_gallon')
        return val * LITERS_PER_IMPERIAL_GALLON;
    return val;
}
export function fromCanonicalLiters(val, unit) {
    if (unit === 'us_gallon')
        return val / LITERS_PER_US_GALLON;
    if (unit === 'imperial_gallon')
        return val / LITERS_PER_IMPERIAL_GALLON;
    return val;
}
export function toCanonicalKmPerLiter(val, unit) {
    if (val <= 0)
        return 0;
    if (unit === 'km_per_liter')
        return val;
    if (unit === 'liter_per_100km')
        return 100 / val;
    if (unit === 'mpg_us')
        return (val * KM_PER_MILE) / LITERS_PER_US_GALLON;
    if (unit === 'mpg_imperial')
        return (val * KM_PER_MILE) / LITERS_PER_IMPERIAL_GALLON;
    return val;
}
export function fromCanonicalKmPerLiter(kmPerL, unit) {
    if (kmPerL <= 0)
        return 0;
    if (unit === 'km_per_liter')
        return kmPerL;
    if (unit === 'liter_per_100km')
        return 100 / kmPerL;
    if (unit === 'mpg_us')
        return (kmPerL * LITERS_PER_US_GALLON) / KM_PER_MILE;
    if (unit === 'mpg_imperial')
        return (kmPerL * LITERS_PER_IMPERIAL_GALLON) / KM_PER_MILE;
    return kmPerL;
}
/**
 * ISO 4217 currencies with no minor unit. Storing "cents" for these would inflate
 * every persisted amount by 100x.
 */
const ZERO_DECIMAL_CURRENCIES = ['JPY', 'KRW', 'CLP', 'ISK', 'VND', 'PYG', 'UGX', 'RWF', 'XAF', 'XOF'];
export function getCurrencyMinorDigits(currencyCode) {
    if (!currencyCode || typeof currencyCode !== 'string')
        return 2;
    if (ZERO_DECIMAL_CURRENCIES.includes(currencyCode.toUpperCase())) {
        return 0;
    }
    return 2;
}
const METRIC_L100 = {
    currencyCode: 'EUR',
    distanceUnit: 'km',
    fuelVolumeUnit: 'liter',
    fuelEconomyUnit: 'liter_per_100km',
};
const METRIC_KMPL = {
    currencyCode: 'BRL',
    distanceUnit: 'km',
    fuelVolumeUnit: 'liter',
    fuelEconomyUnit: 'km_per_liter',
};
/**
 * Defaults keyed by ISO 3166-1 alpha-2 region, NOT by language.
 *
 * Before 08-07 this module derived everything from `localeTag.split('-')[0]`, which
 * is precisely the "language equals country" pitfall the phase research warned
 * about: en-GB resolved to USD and US gallons, en-IN to USD and miles, es-MX to
 * EUR, pt-PT to BRL. Region wins; language is only a fallback.
 */
const REGION_DEFAULTS = {
    // Americas
    US: { currencyCode: 'USD', distanceUnit: 'mi', fuelVolumeUnit: 'us_gallon', fuelEconomyUnit: 'mpg_us' },
    BR: { ...METRIC_KMPL, currencyCode: 'BRL' },
    MX: { ...METRIC_KMPL, currencyCode: 'MXN' },
    CA: { ...METRIC_L100, currencyCode: 'CAD' },
    AR: { ...METRIC_KMPL, currencyCode: 'ARS' },
    CL: { ...METRIC_KMPL, currencyCode: 'CLP' },
    CO: { ...METRIC_KMPL, currencyCode: 'COP' },
    // Europe
    GB: {
        currencyCode: 'GBP',
        distanceUnit: 'mi',
        fuelVolumeUnit: 'imperial_gallon',
        fuelEconomyUnit: 'mpg_imperial',
    },
    IE: { ...METRIC_L100, currencyCode: 'EUR' },
    PT: { ...METRIC_L100, currencyCode: 'EUR' },
    ES: { ...METRIC_L100, currencyCode: 'EUR' },
    FR: { ...METRIC_L100, currencyCode: 'EUR' },
    DE: { ...METRIC_L100, currencyCode: 'EUR' },
    IT: { ...METRIC_L100, currencyCode: 'EUR' },
    NL: { ...METRIC_L100, currencyCode: 'EUR' },
    BE: { ...METRIC_L100, currencyCode: 'EUR' },
    AT: { ...METRIC_L100, currencyCode: 'EUR' },
    NO: { ...METRIC_L100, currencyCode: 'NOK' },
    SE: { ...METRIC_L100, currencyCode: 'SEK' },
    DK: { ...METRIC_L100, currencyCode: 'DKK' },
    FI: { ...METRIC_L100, currencyCode: 'EUR' },
    CH: { ...METRIC_L100, currencyCode: 'CHF' },
    PL: { ...METRIC_L100, currencyCode: 'PLN' },
    // Asia-Pacific
    IN: { ...METRIC_KMPL, currencyCode: 'INR' },
    JP: { ...METRIC_KMPL, currencyCode: 'JPY' },
    KR: { ...METRIC_KMPL, currencyCode: 'KRW' },
    AU: { ...METRIC_L100, currencyCode: 'AUD' },
    NZ: { ...METRIC_L100, currencyCode: 'NZD' },
    SG: { ...METRIC_L100, currencyCode: 'SGD' },
    ZA: { ...METRIC_L100, currencyCode: 'ZAR' },
};
/**
 * Extracts the ISO 3166-1 alpha-2 region subtag from a BCP 47 tag.
 *
 * Handles the script subtag (`zh-Hant-TW`) by taking the first two-letter subtag
 * after the language, and ignores anything that is not a plausible region code.
 */
export function extractRegionSubtag(localeTag) {
    if (!localeTag || typeof localeTag !== 'string')
        return null;
    const subtags = localeTag.split(/[-_]/).slice(1);
    for (const subtag of subtags) {
        if (/^[A-Za-z]{2}$/.test(subtag)) {
            return subtag.toUpperCase();
        }
    }
    return null;
}
export function inferRegionPreferences(localeTag) {
    const safeTag = typeof localeTag === 'string' ? localeTag : '';
    const region = extractRegionSubtag(safeTag);
    if (region && REGION_DEFAULTS[region]) {
        return { ...REGION_DEFAULTS[region], localeTag: safeTag };
    }
    // No usable region subtag (or an unknown one): fall back to the language, which
    // is a guess and is documented as such.
    return inferRegionPreferencesFromLanguage(safeTag);
}
function inferRegionPreferencesFromLanguage(localeTag) {
    const lang = localeTag.split(/[-_]/)[0].toLowerCase();
    switch (lang) {
        case 'en':
            return {
                currencyCode: 'USD',
                localeTag: localeTag || 'en-US',
                distanceUnit: 'mi',
                fuelVolumeUnit: 'us_gallon',
                fuelEconomyUnit: 'mpg_us',
            };
        case 'de':
        case 'fr':
        case 'es':
        case 'it':
        case 'nl':
            return {
                currencyCode: 'EUR',
                localeTag: localeTag || `${lang}-${lang.toUpperCase()}`,
                distanceUnit: 'km',
                fuelVolumeUnit: 'liter',
                fuelEconomyUnit: 'liter_per_100km',
            };
        case 'no':
            return {
                currencyCode: 'NOK',
                localeTag: localeTag || 'no-NO',
                distanceUnit: 'km',
                fuelVolumeUnit: 'liter',
                fuelEconomyUnit: 'liter_per_100km',
            };
        case 'sv':
            return {
                currencyCode: 'SEK',
                localeTag: localeTag || 'sv-SE',
                distanceUnit: 'km',
                fuelVolumeUnit: 'liter',
                fuelEconomyUnit: 'liter_per_100km',
            };
        case 'ja':
            return {
                currencyCode: 'JPY',
                localeTag: localeTag || 'ja-JP',
                distanceUnit: 'km',
                fuelVolumeUnit: 'liter',
                fuelEconomyUnit: 'km_per_liter',
            };
        case 'ko':
            return {
                currencyCode: 'KRW',
                localeTag: localeTag || 'ko-KR',
                distanceUnit: 'km',
                fuelVolumeUnit: 'liter',
                fuelEconomyUnit: 'km_per_liter',
            };
        case 'pt':
        default:
            return {
                currencyCode: 'BRL',
                localeTag: localeTag || 'pt-BR',
                distanceUnit: 'km',
                fuelVolumeUnit: 'liter',
                fuelEconomyUnit: 'km_per_liter',
            };
    }
}

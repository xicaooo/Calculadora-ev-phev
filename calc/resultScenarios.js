import { getCurrencyMinorDigits } from './regionPreferences.js';
// A month uses 30 days in the calculator. Annual projections use 365, not 12 × 30.
export function projectCosts(r, period) {
    const monthly = period === 'month';
    const years = period === 'fiveYears' ? 5 : period === 'twoYears' ? 2 : 1;
    const electric = monthly ? r.monthlyElectricCost : r.annualElectricCost;
    const gasoline = monthly ? r.monthlyGasCost : r.annualGasCost;
    const km = monthly ? r.monthlyKm : r.annualKm;
    if (electric == null || gasoline == null || km == null ||
        ![electric, gasoline, km].every(v => Number.isFinite(v) && v >= 0))
        return null;
    return {
        electric: electric * years,
        gasoline: gasoline * years,
        savings: (gasoline - electric) * years,
        distance: km * years,
    };
}
// Divide whole minor units. At most one cent (or one yen, etc.) separates the shares.
export function splitTrip(total, people, currency) {
    if (!Number.isFinite(total) || total < 0)
        return [];
    const digits = getCurrencyMinorDigits(currency);
    const scale = 10 ** digits;
    // Match the platform formatter used by the total, including half-cent amounts.
    const rounded = total.toLocaleString('en-US', {
        useGrouping: false, minimumFractionDigits: digits, maximumFractionDigits: digits,
    });
    const units = Math.round(Number(rounded) * scale);
    if (!Number.isSafeInteger(units) || units < 0 || !Number.isSafeInteger(people) || people < 1)
        return [];
    const lower = Math.floor(units / people);
    const remainder = units % people;
    return [
        { count: people - remainder, amount: lower / scale },
        { count: remainder, amount: (lower + 1) / scale },
    ].filter(group => group.count > 0);
}
export function usableRange(fullKm, start, reserve) {
    if (![fullKm, start, reserve].every(Number.isFinite) || fullKm <= 0 ||
        start > 100 || reserve < 0 || start <= reserve)
        return null;
    return Math.floor(fullKm * (start - reserve) / 100);
}

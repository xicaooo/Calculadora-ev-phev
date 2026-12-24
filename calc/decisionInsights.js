/**
 * EV vs Combustion decision insights — answers the #1 question of prospective
 * EV/PHEV buyers and owners comparing public DC chargers vs gasoline:
 *   1. Up to what kWh price does the EV remain cheaper than gasoline?
 *   2. If an EV costs X more upfront, how many years/months until fuel savings pay back?
 */
export function calculateBreakEvenInsight(params) {
    const { gasPricePerLiter, gasKmPerLiter, evKwhPer100Km, currentKwhPrice } = params;
    if (!Number.isFinite(gasPricePerLiter) ||
        !Number.isFinite(gasKmPerLiter) ||
        !Number.isFinite(evKwhPer100Km) ||
        !Number.isFinite(currentKwhPrice) ||
        gasPricePerLiter <= 0 ||
        gasKmPerLiter <= 0 ||
        evKwhPer100Km <= 0 ||
        currentKwhPrice < 0) {
        return null;
    }
    // Gas cost per km = gasPricePerLiter / gasKmPerLiter
    // EV kWh per km    = evKwhPer100Km / 100
    // Break-even $/kWh = gasCostPerKm / evKwhPerKm
    const gasCostPerKm = gasPricePerLiter / gasKmPerLiter;
    const evKwhPerKm = evKwhPer100Km / 100;
    const breakEvenKwhPrice = gasCostPerKm / evKwhPerKm;
    if (!Number.isFinite(breakEvenKwhPrice) || breakEvenKwhPrice <= 0) {
        return null;
    }
    const ratioToBreakEven = currentKwhPrice / breakEvenKwhPrice;
    const headroomPercent = (1 - ratioToBreakEven) * 100;
    return {
        breakEvenKwhPrice,
        ratioToBreakEven,
        isEvCheaper: currentKwhPrice < breakEvenKwhPrice,
        headroomPercent,
    };
}
export function calculatePurchasePayback(params) {
    const { priceDifference, monthlySavings } = params;
    if (!Number.isFinite(priceDifference) ||
        !Number.isFinite(monthlySavings) ||
        priceDifference <= 0 ||
        monthlySavings <= 0) {
        return {
            priceDifference: Number.isFinite(priceDifference) ? Math.max(0, priceDifference) : 0,
            monthlySavings: Number.isFinite(monthlySavings) ? monthlySavings : 0,
            annualSavings: Number.isFinite(monthlySavings) ? monthlySavings * 12 : 0,
            paybackMonths: 0,
            paybackYears: 0,
            isViable: false,
        };
    }
    const paybackMonths = priceDifference / monthlySavings;
    const paybackYears = paybackMonths / 12;
    return {
        priceDifference,
        monthlySavings,
        annualSavings: monthlySavings * 12,
        paybackMonths,
        paybackYears,
        isViable: true,
    };
}

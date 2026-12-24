/**
 * Calcula o dimensionamento automático fotovoltaico residencial e o comparativo triplo.
 * Suporta personalização das premissas solares via configurações do usuário.
 */
export function calculateSolarProjection(params) {
    const { monthlyKm, evKwhPer100Km = 16.5, electricityTariffPerKwh, gasolinePricePerLiter = 5.80, combustionKmLiter = 10.0, overrideMonthlyElectricCost, overrideMonthlyGasCost, overrideMonthlyEnergyKwh, chargingEfficiencyPercent, sunHoursPerDay = 4.5, panelPowerW = 600, costPerKwp = 3200, systemEfficiencyPercent = 75, } = params;
    const validKm = Math.max(0, isNaN(monthlyKm) ? 0 : monthlyKm);
    const validEvKwh100 = Math.max(0.1, isNaN(evKwhPer100Km) ? 16.5 : evKwhPer100Km);
    const validTariff = Math.max(0, isNaN(electricityTariffPerKwh) ? 0 : electricityTariffPerKwh);
    const validGasPrice = Math.max(0, isNaN(gasolinePricePerLiter) ? 5.80 : gasolinePricePerLiter);
    const validKmLiter = Math.max(0.1, isNaN(combustionKmLiter) ? 10.0 : combustionKmLiter);
    const validSunHours = Math.max(0.5, isNaN(sunHoursPerDay) || sunHoursPerDay <= 0 ? 4.5 : sunHoursPerDay);
    const validPanelPowerW = Math.max(50, isNaN(panelPowerW) || panelPowerW <= 0 ? 600 : panelPowerW);
    const validCostPerKwp = Math.max(0, isNaN(costPerKwp) || costPerKwp < 0 ? 3200 : costPerKwp);
    const validEfficiency = Math.min(1.0, Math.max(0.1, (isNaN(systemEfficiencyPercent) || systemEfficiencyPercent <= 0 ? 75 : systemEfficiencyPercent) / 100));
    // 1. Consumo de Energia Mensal do VE (kWh/mês), considerando perdas de recarga quando informadas
    const rawChargingEfficiency = chargingEfficiencyPercent !== undefined && Number.isFinite(chargingEfficiencyPercent) && chargingEfficiencyPercent > 0
        ? Math.min(100, Math.max(1, chargingEfficiencyPercent)) / 100
        : 1;
    const baseEvEnergyKwh = ((validKm / 100) * validEvKwh100) / rawChargingEfficiency;
    const monthlyEvEnergyKwh = overrideMonthlyEnergyKwh ?? baseEvEnergyKwh;
    // 2. Dimensionamento Fotovoltaico (kWp)
    // Geração mensal de 1 kWp = 1 kWp * validSunHours * 30 dias * validEfficiency
    const generationPerKwpMonth = 1 * validSunHours * 30 * validEfficiency;
    const rawKwp = monthlyEvEnergyKwh > 0 && generationPerKwpMonth > 0 ? monthlyEvEnergyKwh / generationPerKwpMonth : 0;
    const systemKwp = Math.round(rawKwp * 100) / 100; // Arredondado para até 2 casas decimais (ex: 1.26)
    // 3. Painéis e Área de Telhado (2.5 m² por painel)
    const panelWattageKwp = validPanelPowerW / 1000;
    const panelCount = systemKwp > 0 && panelWattageKwp > 0 ? Math.max(1, Math.ceil(systemKwp / panelWattageKwp)) : 0;
    const roofAreaM2 = panelCount * 2.5;
    // 4. Custos Mensais (Gasolina vs Rede vs Solar) - Usando overrides se fornecidos para consistência perfeita
    const monthlyCostGasoline = overrideMonthlyGasCost ?? ((validKm / validKmLiter) * validGasPrice);
    const monthlyCostGrid = overrideMonthlyElectricCost ?? (monthlyEvEnergyKwh * validTariff);
    const monthlyCostSolar = 0.0; // Recarga Solar R$ 0,00
    // 5. Economias Absolutas
    const monthlySavingsVsGrid = monthlyCostGrid - monthlyCostSolar;
    const monthlySavingsVsGasoline = monthlyCostGasoline - monthlyCostSolar;
    // 6. Custo de Instalação Fotovoltaica turnkey e Payback
    // O custo real do kit é baseado na potência instalada discreta dos painéis recomendados
    const actualInstalledKwp = panelCount * panelWattageKwp;
    const monthlyGenerationKwh = Math.round(actualInstalledKwp * generationPerKwpMonth * 10) / 10;
    const estimatedSystemCost = (actualInstalledKwp > 0 ? actualInstalledKwp : systemKwp) * validCostPerKwp;
    let paybackYears = 0;
    if (estimatedSystemCost > 0 && monthlySavingsVsGrid > 0) {
        const paybackMonths = estimatedSystemCost / monthlySavingsVsGrid;
        paybackYears = Math.round((paybackMonths / 12) * 10) / 10;
    }
    return {
        systemKwp,
        panelCount,
        roofAreaM2,
        monthlyEvEnergyKwh: Math.round(monthlyEvEnergyKwh * 10) / 10,
        monthlyGenerationKwh,
        monthlyCostGasoline,
        monthlyCostGrid,
        monthlyCostSolar,
        monthlySavingsVsGrid,
        monthlySavingsVsGasoline,
        estimatedSystemCost,
        paybackYears,
    };
}

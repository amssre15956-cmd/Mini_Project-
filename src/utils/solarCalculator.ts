import { getStateMeta } from '../data/indianStates';
import { CalculatorInput, RoofType, SolarRecommendation } from '../types/solar';

export const DEFAULT_PANEL_WATTAGE = 555; // Midpoint of 540-575 W Mono PERC / TOPCon panels
export const SQ_FT_PER_KW_MIDPOINT = 90; // Midpoint of 80-100 sq ft per kW
export const SQ_FT_PER_SQ_M = 10.7639;
export const SYSTEM_PERFORMANCE_RATIO = 0.78; // Within 75-80% PR
export const CO2_KG_PER_KWH = 0.82; // CEA India grid emission factor
export const DEGRADATION_25YR_FACTOR = 0.90; // Accounts for ~0.5% annual module degradation over 25 years

export function getRoofFactor(roofType: RoofType): number {
  switch (roofType) {
    case 'RCC':
    case 'Open Terrace':
      return 1.0;
    case 'Tiled':
    case 'Metal Sheet':
      return 0.95;
    default:
      return 1.0;
  }
}

/**
 * Computes PM Surya Ghar: Muft Bijli Yojana central financial assistance:
 * - ₹30,000 per kW for capacity up to 2 kW
 * - ₹18,000 per kW for additional capacity from 2 kW to 3 kW
 * - Capped at maximum ₹78,000 for systems above 3 kW
 */
export function calculatePmSuryaGharSubsidy(capacityKw: number): number {
  if (capacityKw <= 0) return 0;
  if (capacityKw <= 2) {
    return Math.round(capacityKw * 30000);
  }
  if (capacityKw <= 3) {
    return Math.round(2 * 30000 + (capacityKw - 2) * 18000);
  }
  return 78000;
}

/**
 * Estimates recommended kW capacity from monthly kWh:
 * kW = monthly_kWh / 120, rounded to nearest 0.5 kW, minimum 1.0 kW.
 */
export function calculateRecommendedKw(monthlyKwh: number): number {
  if (!Number.isFinite(monthlyKwh) || monthlyKwh <= 0) return 1;
  const raw = monthlyKwh / 120;
  const rounded = Math.round(raw * 2) / 2;
  return Math.max(1, rounded);
}

export function convertToSqFt(area: number, unit: 'sqft' | 'sqm'): number {
  if (!Number.isFinite(area) || area <= 0) return 0;
  return unit === 'sqm' ? Math.round(area * SQ_FT_PER_SQ_M) : Math.round(area);
}

export function validateCalculatorInput(input: CalculatorInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if ((!input.monthlyBillInr || input.monthlyBillInr <= 0) && (!input.monthlyKwhOverride || input.monthlyKwhOverride <= 0)) {
    errors.monthlyBillInr = 'Enter your average monthly bill (₹) or monthly consumption (kWh).';
  }
  if (input.monthlyBillInr < 0 || input.monthlyBillInr > 500000) {
    errors.monthlyBillInr = 'Monthly electricity bill must be between ₹0 and ₹5,00,000.';
  }
  if (input.monthlyKwhOverride !== null && (input.monthlyKwhOverride < 0 || input.monthlyKwhOverride > 100000)) {
    errors.monthlyKwhOverride = 'Monthly consumption must be between 0 and 1,00,000 kWh.';
  }
  const areaSqFt = convertToSqFt(input.rooftopArea, input.areaUnit);
  if (!areaSqFt || areaSqFt < 50) {
    errors.rooftopArea = 'Available rooftop area should be at least 50 sq. ft. (~5 sq. m.).';
  }
  if (input.tariffPerUnit < 1 || input.tariffPerUnit > 30) {
    errors.tariffPerUnit = 'Electricity tariff must be between ₹1 and ₹30 per unit.';
  }
  if (input.costPerKw < 25000 || input.costPerKw > 200000) {
    errors.costPerKw = 'Installation cost per kW must be between ₹25,000 and ₹2,00,000.';
  }
  return errors;
}

export function calculateSolarRecommendation(
  input: CalculatorInput,
  userId = 'demo-user'
): SolarRecommendation {
  const stateMeta = getStateMeta(input.state);
  const tariff = input.tariffPerUnit > 0 ? input.tariffPerUnit : stateMeta.defaultTariffInr;

  const monthlyKwh =
    input.monthlyKwhOverride && input.monthlyKwhOverride > 0
      ? Math.round(input.monthlyKwhOverride)
      : Math.max(1, Math.round(input.monthlyBillInr / tariff));

  const monthlyBill =
    input.monthlyBillInr > 0 ? Math.round(input.monthlyBillInr) : Math.round(monthlyKwh * tariff);

  const rooftopAreaSqFt = convertToSqFt(input.rooftopArea, input.areaUnit);
  const recommendedKw = calculateRecommendedKw(monthlyKwh);
  const maxFeasibleKwByArea = Math.max(
    0.5,
    Math.floor((rooftopAreaSqFt / SQ_FT_PER_KW_MIDPOINT) * 2) / 2
  );

  const requiredAreaSqFt = Math.round(recommendedKw * SQ_FT_PER_KW_MIDPOINT);
  const requiredAreaRangeSqFt: [number, number] = [
    Math.round(recommendedKw * 80),
    Math.round(recommendedKw * 100),
  ];
  const areaConstraintWarning = rooftopAreaSqFt > 0 && rooftopAreaSqFt < requiredAreaRangeSqFt[0];

  const panelCount = Math.max(1, Math.ceil((recommendedKw * 1000) / DEFAULT_PANEL_WATTAGE));

  const peakSunHours = stateMeta.peakSunHours;
  const roofFactor = getRoofFactor(input.roofType);
  const dailyGenKwh = recommendedKw * peakSunHours * SYSTEM_PERFORMANCE_RATIO * roofFactor;
  const monthlyGenKwh = Math.round(dailyGenKwh * 30);
  const annualGenKwh = Math.round(dailyGenKwh * 365);

  const monthlySavings = Math.round(monthlyGenKwh * tariff);
  const annualSavings = monthlySavings * 12;
  const lifetimeSavings25Yr = Math.round(annualSavings * 25 * DEGRADATION_25YR_FACTOR);

  const grossCost = Math.round(recommendedKw * input.costPerKw);
  const subsidyAmount = calculatePmSuryaGharSubsidy(recommendedKw);
  const netCost = Math.max(0, grossCost - subsidyAmount);
  const paybackYears = Number((netCost / Math.max(1, annualSavings)).toFixed(1));

  const co2ReductionKgPerYear = Math.round(annualGenKwh * CO2_KG_PER_KWH);
  const treesEquivalentPerYear = Math.max(1, Math.round(co2ReductionKgPerYear / 21));

  return {
    id: `calc_${Date.now()}`,
    userId,
    label: input.label?.trim() || `${recommendedKw} kW ${input.roofType} Rooftop`,
    state: stateMeta.state,
    city: input.city.trim() || stateMeta.majorCities[0],
    roofType: input.roofType,
    monthlyBill,
    monthlyKwh,
    tariffPerUnit: Number(tariff.toFixed(2)),
    rooftopAreaSqFt,
    costPerKw: Math.round(input.costPerKw),
    recommendedKw,
    maxFeasibleKwByArea,
    areaConstraintWarning,
    panelCount,
    panelWattage: DEFAULT_PANEL_WATTAGE,
    requiredAreaSqFt,
    requiredAreaRangeSqFt,
    peakSunHours,
    performanceRatio: SYSTEM_PERFORMANCE_RATIO,
    monthlyGenKwh,
    annualGenKwh,
    monthlySavings,
    annualSavings,
    lifetimeSavings25Yr,
    grossCost,
    subsidyAmount,
    netCost,
    paybackYears,
    co2ReductionKgPerYear,
    treesEquivalentPerYear,
    createdAt: new Date().toISOString(),
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

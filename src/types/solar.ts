export type RoofType = 'RCC' | 'Tiled' | 'Metal Sheet' | 'Open Terrace';
export type AreaUnit = 'sqft' | 'sqm';
export type LanguageCode = 'en' | 'hi';
export type AppTab = 'home' | 'calculator' | 'subsidy' | 'vendors' | 'learn';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  discom: string;
  language: LanguageCode;
  darkMode: boolean;
  reminderEnabled: boolean;
  reminderDay: number;
  isDemo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CalculatorInput {
  label?: string;
  monthlyBillInr: number;
  monthlyKwhOverride: number | null;
  rooftopArea: number;
  areaUnit: AreaUnit;
  roofType: RoofType;
  state: string;
  city: string;
  tariffPerUnit: number;
  costPerKw: number;
}

export interface SolarRecommendation {
  id: string;
  userId: string;
  label: string;
  state: string;
  city: string;
  roofType: RoofType;
  monthlyBill: number;
  monthlyKwh: number;
  tariffPerUnit: number;
  rooftopAreaSqFt: number;
  costPerKw: number;
  recommendedKw: number;
  maxFeasibleKwByArea: number;
  areaConstraintWarning: boolean;
  panelCount: number;
  panelWattage: number;
  requiredAreaSqFt: number;
  requiredAreaRangeSqFt: [number, number];
  peakSunHours: number;
  performanceRatio: number;
  monthlyGenKwh: number;
  annualGenKwh: number;
  monthlySavings: number;
  annualSavings: number;
  lifetimeSavings25Yr: number;
  grossCost: number;
  subsidyAmount: number;
  netCost: number;
  paybackYears: number;
  co2ReductionKgPerYear: number;
  treesEquivalentPerYear: number;
  createdAt: string;
}

export interface MonthlyBillEntry {
  id: string;
  userId: string;
  month: string; // YYYY-MM
  actualBillInr: number;
  actualKwh: number;
  estimatedBillWithoutSolarInr: number;
  estimatedSavingsInr: number;
  actualSavingsInr: number;
  notes?: string;
  createdAt: string;
}

export interface SolarVendor {
  id: string;
  name: string;
  city: string;
  state: string;
  services: string[];
  panelBrands: string[];
  phone: string;
  rating: number;
  reviewCount: number;
  startingCostPerKw: number;
  minCapacityKw: number;
  maxCapacityKw: number;
  mnreEmpaneled: boolean;
  warrantyYears: number;
  isSample: boolean;
}

export interface QuoteRequest {
  id: string;
  userId: string;
  vendorId: string;
  vendorName: string;
  recommendedKw: number;
  city: string;
  phone: string;
  notes?: string;
  status: 'Submitted' | 'Contacted';
  createdAt: string;
}

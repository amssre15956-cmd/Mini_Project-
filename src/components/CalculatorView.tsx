import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookmarkCheck,
  CheckCircle2,
  Leaf,
  Plus,
  Ruler,
  Sun,
  Trash2,
} from 'lucide-react';
import { INDIAN_STATES, getStateMeta } from '../data/indianStates';
import {
  AreaUnit,
  CalculatorInput,
  LanguageCode,
  MonthlyBillEntry,
  RoofType,
  SolarRecommendation,
  UserProfile,
} from '../types/solar';
import {
  calculateSolarRecommendation,
  formatInr,
  validateCalculatorInput,
} from '../utils/solarCalculator';
import { t } from '../utils/i18n';
import { SavingsChart } from './SavingsChart';

interface CalculatorViewProps {
  profile: UserProfile;
  language: LanguageCode;
  initialSubView?: 'estimator' | 'tracker';
  activeCalculation: SolarRecommendation;
  savedCalculations: SolarRecommendation[];
  bills: MonthlyBillEntry[];
  onSaveCalculation: (calc: SolarRecommendation) => void;
  onSelectCalculation: (calc: SolarRecommendation) => void;
  onDeleteCalculation: (id: string) => void;
  onAddBill: (bill: MonthlyBillEntry) => void;
  onDeleteBill: (id: string) => void;
}

const ROOF_TYPES: RoofType[] = ['RCC', 'Tiled', 'Metal Sheet', 'Open Terrace'];

export const CalculatorView: React.FC<CalculatorViewProps> = ({
  profile,
  language,
  initialSubView = 'estimator',
  activeCalculation,
  savedCalculations,
  bills,
  onSaveCalculation,
  onSelectCalculation,
  onDeleteCalculation,
  onAddBill,
  onDeleteBill,
}) => {
  const [subView, setSubView] = useState<'estimator' | 'tracker'>(initialSubView);

  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);

  const defaultStateMeta = getStateMeta(profile.state);

  const [monthlyBillInr, setMonthlyBillInr] = useState<string>(
    String(activeCalculation.monthlyBill || 3060)
  );
  const [monthlyKwhStr, setMonthlyKwhStr] = useState<string>('');
  const [rooftopAreaStr, setRooftopAreaStr] = useState<string>(
    String(activeCalculation.rooftopAreaSqFt || 400)
  );
  const [areaUnit, setAreaUnit] = useState<AreaUnit>('sqft');
  const [roofType, setRoofType] = useState<RoofType>(activeCalculation.roofType || 'RCC');
  const [stateName, setStateName] = useState<string>(profile.state || defaultStateMeta.state);
  const [city, setCity] = useState<string>(profile.city || defaultStateMeta.majorCities[0]);
  const [tariffStr, setTariffStr] = useState<string>(
    String(activeCalculation.tariffPerUnit || defaultStateMeta.defaultTariffInr)
  );
  const [costPerKw, setCostPerKw] = useState<number>(activeCalculation.costPerKw || 60000);
  const [calcLabel, setCalcLabel] = useState<string>('');

  const [result, setResult] = useState<SolarRecommendation>(activeCalculation);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Bill logger form state
  const [billMonth, setBillMonth] = useState<string>('2026-11');
  const [actualBillStr, setActualBillStr] = useState<string>('');
  const [actualKwhStr, setActualKwhStr] = useState<string>('');
  const [billNotes, setBillNotes] = useState<string>('');
  const [billError, setBillError] = useState<string | null>(null);

  const handleStateSelect = (newState: string) => {
    setStateName(newState);
    const meta = getStateMeta(newState);
    setCity(meta.majorCities[0]);
    setTariffStr(String(meta.defaultTariffInr));
  };

  const buildInput = (): CalculatorInput => ({
    label: calcLabel,
    monthlyBillInr: Number(monthlyBillInr) || 0,
    monthlyKwhOverride: monthlyKwhStr.trim() ? Number(monthlyKwhStr) : null,
    rooftopArea: Number(rooftopAreaStr) || 0,
    areaUnit,
    roofType,
    state: stateName,
    city,
    tariffPerUnit: Number(tariffStr) || 0,
    costPerKw,
  });

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveFeedback(null);
    const input = buildInput();
    const validationErrors = validateCalculatorInput(input);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const computed = calculateSolarRecommendation(input, profile.uid);
    setResult(computed);
    onSelectCalculation(computed);
  };

  const handleSave = () => {
    const input = buildInput();
    const validationErrors = validateCalculatorInput(input);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const toSave = calculateSolarRecommendation(input, profile.uid);
    setResult(toSave);
    onSaveCalculation(toSave);
    setSaveFeedback(t(language, 'savedSuccess'));
  };

  const handleAddBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBillError(null);

    const actualBill = Number(actualBillStr);
    const actualKwh = Number(actualKwhStr);

    if (!billMonth.trim()) {
      setBillError('Please select a billing month.');
      return;
    }
    if (!Number.isFinite(actualBill) || actualBill < 0 || actualBillStr.trim() === '') {
      setBillError('Enter your actual monthly bill amount in ₹ (0 or higher).');
      return;
    }
    if (!Number.isFinite(actualKwh) || actualKwh < 0 || actualKwhStr.trim() === '') {
      setBillError('Enter the billed grid units in kWh.');
      return;
    }

    const baselineBill = activeCalculation.monthlyBill;
    const actualSavings = Math.round(baselineBill - actualBill);

    const entry: MonthlyBillEntry = {
      id: `bill_${Date.now()}`,
      userId: profile.uid,
      month: billMonth,
      actualBillInr: Math.round(actualBill),
      actualKwh: Math.round(actualKwh),
      estimatedBillWithoutSolarInr: baselineBill,
      estimatedSavingsInr: activeCalculation.monthlySavings,
      actualSavingsInr: actualSavings,
      notes: billNotes.trim(),
      createdAt: new Date().toISOString(),
    };

    onAddBill(entry);
    setActualBillStr('');
    setActualKwhStr('');
    setBillNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {subView === 'estimator'
              ? language === 'hi'
                ? 'सोलर रूफटॉप कैलकुलेटर'
                : 'Solar Rooftop Calculator'
              : language === 'hi'
                ? 'मासिक बचत ट्रैकर और सहेजी गई गणनाएं'
                : 'Savings Tracker & Saved Estimates'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {subView === 'estimator'
              ? 'Transparent sizing using monthly consumption, state peak sun hours, and PM Surya Ghar subsidy slabs.'
              : 'Compare your monthly electricity bills against estimated solar generation and manage saved plans.'}
          </p>
        </div>

        <div
          className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 self-start"
          role="tablist"
          aria-label="Calculator sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'estimator'}
            onClick={() => setSubView('estimator')}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subView === 'estimator'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Solar Estimator
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'tracker'}
            onClick={() => setSubView('tracker')}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subView === 'tracker'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Savings Tracker ({bills.length})
          </button>
        </div>
      </div>

      {subView === 'estimator' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Input Form */}
          <form
            onSubmit={handleCalculate}
            className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5"
          >
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Household & Roof Details
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="calc-label" className="block text-sm font-medium">
                Plan Label (Optional)
              </label>
              <input
                id="calc-label"
                type="text"
                value={calcLabel}
                onChange={(e) => setCalcLabel(e.target.value)}
                placeholder="e.g., Main Home Terrace"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div className="space-y-1.5">
                <label htmlFor="calc-bill" className="block text-sm font-medium whitespace-nowrap">
                  Avg. Monthly Bill (₹) *
                </label>
                <input
                  id="calc-bill"
                  type="number"
                  min={0}
                  max={500000}
                  value={monthlyBillInr}
                  onChange={(e) => setMonthlyBillInr(e.target.value)}
                  placeholder="3000"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                {errors.monthlyBillInr && (
                  <p className="text-xs text-red-600 dark:text-red-400">{errors.monthlyBillInr}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="calc-kwh" className="block text-sm font-medium whitespace-nowrap">
                  Monthly Units (kWh)
                </label>
                <input
                  id="calc-kwh"
                  type="number"
                  min={0}
                  max={100000}
                  value={monthlyKwhStr}
                  onChange={(e) => setMonthlyKwhStr(e.target.value)}
                  placeholder="Auto from bill"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                {errors.monthlyKwhOverride && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {errors.monthlyKwhOverride}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="calc-area" className="block text-sm font-medium">
                  Available Rooftop Area *
                </label>
                <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
                  <button
                    type="button"
                    onClick={() => setAreaUnit('sqft')}
                    className={`min-h-[32px] px-2.5 rounded-md text-xs font-semibold ${
                      areaUnit === 'sqft'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    sq. ft.
                  </button>
                  <button
                    type="button"
                    onClick={() => setAreaUnit('sqm')}
                    className={`min-h-[32px] px-2.5 rounded-md text-xs font-semibold ${
                      areaUnit === 'sqm'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    sq. m.
                  </button>
                </div>
              </div>
              <input
                id="calc-area"
                type="number"
                min={1}
                value={rooftopAreaStr}
                onChange={(e) => setRooftopAreaStr(e.target.value)}
                placeholder={areaUnit === 'sqft' ? '400' : '37'}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              {errors.rooftopArea && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.rooftopArea}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium">Roof Type</span>
              <div className="grid grid-cols-2 gap-2">
                {ROOF_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setRoofType(type)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                      roofType === type
                        ? 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="calc-state" className="block text-sm font-medium">
                  State
                </label>
                <select
                  id="calc-state"
                  value={stateName}
                  onChange={(e) => handleStateSelect(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s.state} value={s.state}>
                      {s.state}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="calc-city" className="block text-sm font-medium">
                  City
                </label>
                <input
                  id="calc-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="calc-tariff" className="block text-sm font-medium">
                Electricity Tariff (₹/unit)
              </label>
              <input
                id="calc-tariff"
                type="number"
                step="0.1"
                min={1}
                max={30}
                value={tariffStr}
                onChange={(e) => setTariffStr(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              {errors.tariffPerUnit && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.tariffPerUnit}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="calc-cost-slider" className="font-medium">
                  Est. Cost per kW (Before Subsidy)
                </label>
                <span className="font-mono-num font-semibold text-emerald-700 dark:text-emerald-400">
                  {formatInr(costPerKw)}
                </span>
              </div>
              <input
                id="calc-cost-slider"
                type="range"
                min={50000}
                max={75000}
                step={1000}
                value={costPerKw}
                onChange={(e) => setCostPerKw(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
              <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                <span>₹50,000/kW</span>
                <span>Default ₹60,000/kW</span>
                <span>₹75,000/kW</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors"
            >
              Calculate Recommendation
            </button>
          </form>

          {/* Recommendation Results */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                <div>
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Recommended System Estimate · {result.state}
                  </p>
                  <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1 font-mono-num">
                    {result.recommendedKw} kW Rooftop Plant
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    Approx. {result.panelCount} panels (540–575 W Mono PERC) · {result.roofType} roof
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <BookmarkCheck className="w-4 h-4" />
                  {t(language, 'saveCalculation')}
                </button>
              </div>

              {saveFeedback && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-sm text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {saveFeedback}
                </div>
              )}

              {result.areaConstraintWarning && (
                <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800 flex items-start gap-3 text-sm text-orange-900 dark:text-orange-200">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-orange-600 dark:text-orange-400" />
                  <div>
                    <div className="font-semibold">Rooftop Area Advisory</div>
                    <p className="text-xs mt-0.5 leading-relaxed">
                      A {result.recommendedKw} kW system needs {result.requiredAreaRangeSqFt[0]}–
                      {result.requiredAreaRangeSqFt[1]} sq. ft. shadow-free area, while you entered{' '}
                      {result.rooftopAreaSqFt} sq. ft. Your roof comfortably supports up to{' '}
                      <span className="font-semibold">{result.maxFeasibleKwByArea} kW</span> unless
                      an elevated structure is used.
                    </p>
                  </div>
                </div>
              )}

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Required Area</div>
                  <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-white mt-1">
                    ~{result.requiredAreaSqFt} sq ft
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                    ({result.requiredAreaRangeSqFt[0]}–{result.requiredAreaRangeSqFt[1]} sq ft)
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Monthly Generation
                  </div>
                  <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {result.monthlyGenKwh} kWh
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                    {result.annualGenKwh.toLocaleString('en-IN')} kWh / yr
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Monthly Savings</div>
                  <div className="font-mono-num text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                    {formatInr(result.monthlySavings)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                    {formatInr(result.annualSavings)} / yr
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Cost Before Subsidy
                  </div>
                  <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {formatInr(result.grossCost)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                    @ {formatInr(result.costPerKw)}/kW
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                  <div className="text-xs text-emerald-800 dark:text-emerald-300">
                    PM Surya Ghar Subsidy
                  </div>
                  <div className="font-mono-num text-lg font-bold text-emerald-800 dark:text-emerald-300 mt-1">
                    - {formatInr(result.subsidyAmount)}
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-emerald-400">
                    Central DBT credit
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Net System Cost
                  </div>
                  <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {formatInr(result.netCost)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                    Payback: {result.paybackYears} yrs
                  </div>
                </div>
              </div>

              {/* 25-Year & CO2 Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                  <Sun className="w-6 h-6 text-amber-500 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Estimated 25-Year Savings
                    </div>
                    <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                      {formatInr(result.lifetimeSavings25Yr)}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                  <Leaf className="w-6 h-6 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      CO2 Offset per Year
                    </div>
                    <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                      {result.co2ReductionKgPerYear.toLocaleString('en-IN')} kg (~
                      {result.treesEquivalentPerYear} trees)
                    </div>
                  </div>
                </div>
              </div>

              {/* Transparent Formula Explanation */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Ruler className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  Transparent Calculation Assumptions
                </div>
                <p>
                  Monthly consumption: <span className="font-mono-num">{result.monthlyKwh} kWh</span>{' '}
                  ÷ 120 kWh/kW = recommended{' '}
                  <span className="font-mono-num">{result.recommendedKw} kW</span> (rounded to
                  nearest 0.5 kW, min 1 kW).
                </p>
                <p>
                  Generation model: <span className="font-mono-num">{result.peakSunHours}</span>{' '}
                  peak sun hrs/day ({result.state}) ×{' '}
                  <span className="font-mono-num">{Math.round(result.performanceRatio * 100)}%</span>{' '}
                  performance ratio · 25-year savings include ~0.5%/yr module degradation.
                </p>
                <p className="pt-1 text-slate-500 dark:text-slate-400">
                  {t(language, 'estimateDisclaimer')}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Monthly Bill Logger + Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddBillSubmit}
              className="lg:col-span-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Add Actual Monthly Bill
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Baseline without solar: {formatInr(activeCalculation.monthlyBill)}/mo · Est.
                savings: {formatInr(activeCalculation.monthlySavings)}/mo
              </p>

              {billError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-xs text-red-800 dark:text-red-200">
                  {billError}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="bill-month" className="block text-sm font-medium">
                  Month *
                </label>
                <input
                  id="bill-month"
                  type="month"
                  value={billMonth}
                  onChange={(e) => setBillMonth(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bill-actual-inr" className="block text-sm font-medium">
                  Actual Electricity Bill Paid (₹) *
                </label>
                <input
                  id="bill-actual-inr"
                  type="number"
                  min={0}
                  value={actualBillStr}
                  onChange={(e) => setActualBillStr(e.target.value)}
                  placeholder="e.g., 550"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bill-actual-kwh" className="block text-sm font-medium">
                  Grid Units Imported (kWh) *
                </label>
                <input
                  id="bill-actual-kwh"
                  type="number"
                  min={0}
                  value={actualKwhStr}
                  onChange={(e) => setActualKwhStr(e.target.value)}
                  placeholder="e.g., 65"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bill-notes" className="block text-sm font-medium">
                  Notes (Optional)
                </label>
                <input
                  id="bill-notes"
                  type="text"
                  value={billNotes}
                  onChange={(e) => setBillNotes(e.target.value)}
                  placeholder="e.g., Cleaned panels mid-month"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Save Monthly Bill Entry
              </button>
            </form>

            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Estimated vs. Actual Monthly Savings
                </h2>
                <SavingsChart bills={bills} />
              </div>

              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Logged Electricity Bills ({bills.length})
                </h2>

                {bills.length === 0 ? (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    No monthly bills logged yet. Add your latest DISCOM bill using the form.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {[...bills].reverse().map((b) => (
                      <div
                        key={b.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                            <span className="font-mono-num">{b.month}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">Paid {formatInr(b.actualBillInr)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-xs font-normal text-slate-500 dark:text-slate-400 font-mono-num">
                              {b.actualKwh} kWh
                            </span>
                          </div>
                          {b.notes && (
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                              {b.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <div className="text-right">
                            <div className="text-sm font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
                              Saved {formatInr(b.actualSavingsInr)}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                              Est {formatInr(b.estimatedSavingsInr)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteBill(b.id)}
                            aria-label={`Delete bill for ${b.month}`}
                            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 flex items-center justify-center transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Saved Calculations List */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Saved Solar Calculations ({savedCalculations.length})
            </h2>

            {savedCalculations.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No calculations saved yet. Use the Solar Estimator tab and click “Save Calculation”.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedCalculations.map((calc) => {
                  const isActive = calc.id === activeCalculation.id;
                  return (
                    <div
                      key={calc.id}
                      className={`rounded-2xl border p-4 space-y-3 ${
                        isActive
                          ? 'border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {calc.label}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {calc.city}, {calc.state} · {calc.roofType}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteCalculation(calc.id)}
                          aria-label={`Delete calculation ${calc.label}`}
                          className="min-w-[40px] min-h-[40px] rounded-lg text-slate-400 hover:text-red-600 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs font-mono-num">
                        <div>
                          <span className="text-slate-500 dark:text-slate-400 block">Size</span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {calc.recommendedKw} kW
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400 block">Net Cost</span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {formatInr(calc.netCost)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400 block">Subsidy</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {formatInr(calc.subsidyAmount)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400 block">Savings/mo</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {formatInr(calc.monthlySavings)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onSelectCalculation(calc);
                          setResult(calc);
                          setSubView('estimator');
                        }}
                        className="w-full min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        {isActive ? 'Currently Active on Dashboard' : 'Load onto Dashboard'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

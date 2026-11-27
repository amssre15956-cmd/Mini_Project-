import React from 'react';
import {
  ArrowRight,
  Bell,
  Calculator,
  Clock,
  IndianRupee,
  Landmark,
  MapPin,
  Store,
  Sun,
  Zap,
} from 'lucide-react';
import {
  AppTab,
  LanguageCode,
  MonthlyBillEntry,
  SolarRecommendation,
  UserProfile,
} from '../types/solar';
import { formatInr } from '../utils/solarCalculator';
import { t } from '../utils/i18n';
import { SavingsChart } from './SavingsChart';

interface HomeDashboardProps {
  profile: UserProfile;
  language: LanguageCode;
  activeCalculation: SolarRecommendation;
  bills: MonthlyBillEntry[];
  reminderDismissed: boolean;
  onDismissReminder: () => void;
  onNavigate: (tab: AppTab, subView?: 'estimator' | 'tracker') => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  language,
  activeCalculation,
  bills,
  reminderDismissed,
  onDismissReminder,
  onNavigate,
}) => {
  const totalActualSavings = bills.reduce((sum, b) => sum + Math.max(0, b.actualSavingsInr), 0);

  return (
    <div className="space-y-8">
      {/* Monthly Bill Reminder Banner */}
      {profile.reminderEnabled && !reminderDismissed && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {language === 'hi'
                  ? `मासिक बिल अनुस्मारक (हर महीने की ${profile.reminderDay} तारीख)`
                  : `Monthly Bill Reminder · Day ${profile.reminderDay}`}
              </h2>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                {language === 'hi'
                  ? 'अनुमानित बनाम वास्तविक बचत ट्रैक करने के लिए इस महीने का बिजली बिल जोड़ें।'
                  : 'Add this month’s DISCOM bill to compare actual savings.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('calculator', 'tracker')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              {t(language, 'logMonthlyBill')}
            </button>
            <button
              type="button"
              onClick={onDismissReminder}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Hero Split Banner */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                <MapPin className="w-3.5 h-3.5" />
                {profile.city}, {profile.state}
              </span>
              <span aria-hidden="true">·</span>
              <span>{profile.discom || 'State DISCOM'}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
              {language === 'hi'
                ? `नमस्ते, ${profile.name}`
                : `Namaste, ${profile.name}`}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              {language === 'hi'
                ? `आपके घर (${activeCalculation.roofType}) के लिए ${activeCalculation.recommendedKw} kW सोलर प्लांट अनुशंसित है, जिससे सालाना ${formatInr(activeCalculation.annualSavings)} की बचत हो सकती है।`
                : `Based on your ${formatInr(activeCalculation.monthlyBill)} monthly electricity bill, a ${activeCalculation.recommendedKw} kW ${activeCalculation.roofType} rooftop system can save ${formatInr(activeCalculation.annualSavings)} every year.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('calculator', 'estimator')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Calculator className="w-4 h-4" />
              {t(language, 'runCalculator')}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('vendors')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Store className="w-4 h-4" />
              {t(language, 'findVendors')}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[220px] bg-slate-100 dark:bg-slate-800 relative">
          <img
            src="/src/assets/images/solar_hero_rooftop_1795769120908.jpg"
            alt="Residential rooftop solar array in India"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Personalized Summary KPIs */}
      <section aria-labelledby="summary-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="summary-heading" className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {language === 'hi' ? 'आपका सोलर सारांश (अनुमान)' : 'Your Solar Summary (Estimate)'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {activeCalculation.label}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{t(language, 'recommendedCapacity')}</span>
              <Sun className="w-4 h-4 text-amber-500" />
            </div>
            <div className="font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
              {activeCalculation.recommendedKw} kW
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {activeCalculation.panelCount} panels · {activeCalculation.requiredAreaSqFt} sq ft
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{t(language, 'monthlySavings')}</span>
              <IndianRupee className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            </div>
            <div className="font-mono-num text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {formatInr(activeCalculation.monthlySavings)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 font-mono-num">
              {activeCalculation.monthlyGenKwh} kWh / mo
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{t(language, 'systemCost')}</span>
              <Zap className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
              {formatInr(activeCalculation.netCost)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 font-mono-num">
              Gross {formatInr(activeCalculation.grossCost)}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{t(language, 'subsidyAmount')}</span>
              <Landmark className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            </div>
            <div className="font-mono-num text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {formatInr(activeCalculation.subsidyAmount)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Central DBT assistance
            </div>
          </div>

          <div className="col-span-2 lg:col-span-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{t(language, 'paybackPeriod')}</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
              {activeCalculation.paybackYears} yrs
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 font-mono-num">
              25-yr: {formatInr(activeCalculation.lifetimeSavings25Yr)}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section aria-labelledby="actions-heading" className="space-y-4">
        <h2 id="actions-heading" className="font-display text-xl font-bold text-slate-900 dark:text-white">
          {t(language, 'quickActions')}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('calculator', 'estimator')}
            className="min-h-[68px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-600 text-left flex items-center gap-3 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {t(language, 'runCalculator')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Bill & roof area</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('calculator', 'tracker')}
            className="min-h-[68px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 dark:hover:border-amber-500 text-left flex items-center gap-3 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
              <IndianRupee className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {t(language, 'logMonthlyBill')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Track actual savings</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('subsidy')}
            className="min-h-[68px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 dark:hover:border-orange-500 text-left flex items-center gap-3 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-400 flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {t(language, 'checkSubsidy')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Up to ₹78,000</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('vendors')}
            className="min-h-[68px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-600 text-left flex items-center gap-3 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {t(language, 'findVendors')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Sample installers</div>
            </div>
          </button>
        </div>
      </section>

      {/* Savings Tracker Overview */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {language === 'hi' ? 'मासिक बचत ट्रैकर' : 'Monthly Savings Tracker'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Cumulative tracked savings:{' '}
              <span className="font-mono-num font-semibold text-emerald-700 dark:text-emerald-400">
                {formatInr(totalActualSavings)}
              </span>{' '}
              across {bills.length} logged months
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('calculator', 'tracker')}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap self-start sm:self-auto"
          >
            Open Savings Tracker
          </button>
        </div>

        <SavingsChart bills={bills} />
      </section>

      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        {t(language, 'estimateDisclaimer')}
      </p>
    </div>
  );
};

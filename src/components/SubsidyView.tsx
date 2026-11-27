import React, { useState } from 'react';
import { CheckSquare, ExternalLink, FileText, Landmark, Square } from 'lucide-react';
import { LanguageCode } from '../types/solar';
import { calculatePmSuryaGharSubsidy, formatInr } from '../utils/solarCalculator';

interface SubsidyViewProps {
  language: LanguageCode;
  checklist: Record<string, boolean>;
  onToggleChecklistItem: (key: string) => void;
}

const ELIGIBILITY_ITEMS = [
  {
    key: 'residential',
    en: 'Indian citizen with a residential electricity connection (commercial connections excluded)',
    hi: 'भारतीय नागरिक और वैध आवासीय बिजली कनेक्शन (व्यावसायिक कनेक्शन पात्र नहीं)',
  },
  {
    key: 'discom',
    en: 'Active meter under a state electricity distribution company (DISCOM)',
    hi: 'राज्य बिजली वितरण कंपनी (DISCOM) के अंतर्गत सक्रिय बिजली मीटर',
  },
  {
    key: 'roof',
    en: 'Own shadow-free rooftop space suitable for solar panel mounting',
    hi: 'सोलर पैनल लगाने के लिए अपनी छाया-रहित छत की जगह',
  },
  {
    key: 'noPrior',
    en: 'Have not previously availed any central government rooftop solar subsidy',
    hi: 'पहले से किसी केंद्रीय रूफटॉप सोलर सब्सिडी का लाभ न लिया हो',
  },
  {
    key: 'bank',
    en: 'Aadhaar-linked bank account for Direct Benefit Transfer (DBT)',
    hi: 'सीधे बैंक खाते में सब्सिडी (DBT) के लिए आधार से जुड़ा बैंक खाता',
  },
];

const DOCUMENTS = [
  'Latest Electricity Bill (showing Consumer Number & DISCOM)',
  'Aadhaar Card / Government Photo ID',
  'Roof Ownership Proof / Property Tax Receipt',
  'Cancelled Cheque or Bank Passbook Copy (for DBT)',
  'Passport-size Photograph of the Applicant',
];

const STEPS = [
  'Register on the official PM Surya Ghar National Portal using your State, DISCOM, and Consumer Number.',
  'Submit the Rooftop Solar application form and await online DISCOM Technical Feasibility approval.',
  'Select an MNRE/DISCOM-empaneled vendor and complete installation of DCR (Made in India) solar panels.',
  'Submit plant details and apply for Net Metering on the portal after installation.',
  'DISCOM engineer inspects the plant and installs the bi-directional Net Meter to issue a Commissioning Certificate.',
  'Upload bank account details on the portal; central subsidy is credited via DBT within ~30 days.',
];

export const SubsidyView: React.FC<SubsidyViewProps> = ({
  language,
  checklist,
  onToggleChecklistItem,
}) => {
  const [sampleKw, setSampleKw] = useState<number>(3);
  const calculatedSubsidy = calculatePmSuryaGharSubsidy(sampleKw);
  const completedCount = ELIGIBILITY_ITEMS.filter((item) => checklist[item.key]).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Central Financial Assistance · Ministry of New & Renewable Energy (MNRE)
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {language === 'hi'
              ? 'पीएम सूर्य घर: मुफ्त बिजली योजना सब्सिडी'
              : 'PM Surya Ghar: Muft Bijli Yojana Subsidy'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Official residential rooftop solar applications must be submitted online through the PM
            Surya Ghar National Portal to receive Direct Benefit Transfer (DBT) subsidy.
          </p>
        </div>

        <a
          href="https://pmsuryaghar.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Landmark className="w-4 h-4" />
          Visit Official National Portal
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      {/* Official Slab Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Tier 1 · Up to 2 kW
          </div>
          <div className="font-mono-num text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            ₹30,000 / kW
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            1 kW gets ₹30,000 · 2 kW gets ₹60,000 in direct central financial assistance.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Tier 2 · Additional 2 kW to 3 kW
          </div>
          <div className="font-mono-num text-2xl font-bold text-amber-600 dark:text-amber-400">
            ₹18,000 / kW
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Additional capacity between 2 kW and 3 kW receives ₹18,000 per kW (₹78,000 total at 3 kW).
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Tier 3 · Above 3 kW Systems
          </div>
          <div className="font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
            Max ₹78,000
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Systems larger than 3 kW (e.g., 4 kW, 5 kW, 10 kW) are capped at ₹78,000 central subsidy.
          </p>
        </div>
      </section>

      {/* Interactive Subsidy Checker */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Quick Subsidy Slab Checker
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Slide to inspect central subsidy by plant capacity
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="font-mono-num text-xl font-bold text-slate-900 dark:text-white">
              {sampleKw} kW
            </span>{' '}
            <span className="text-slate-400">→</span>{' '}
            <span className="font-mono-num text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {formatInr(calculatedSubsidy)}
            </span>
          </div>
        </div>

        <input
          type="range"
          min={1}
          max={10}
          step={0.5}
          value={sampleKw}
          onChange={(e) => setSampleKw(Number(e.target.value))}
          aria-label="Select solar capacity in kW to check subsidy"
          className="w-full accent-emerald-700"
        />
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-mono-num">
          <span>1 kW (₹30,000)</span>
          <span>2 kW (₹60,000)</span>
          <span>3 kW (₹78,000)</span>
          <span>10 kW (₹78,000 cap)</span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Eligibility Checklist */}
        <section className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Eligibility Checklist
            </h2>
            <span className="font-mono-num text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {completedCount}/{ELIGIBILITY_ITEMS.length} checked
            </span>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {ELIGIBILITY_ITEMS.map((item) => {
              const checked = Boolean(checklist[item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onToggleChecklistItem(item.key)}
                  className="w-full min-h-[52px] py-3 text-left flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl px-2 transition-colors"
                >
                  {checked ? (
                    <CheckSquare className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span
                    className={`text-sm ${
                      checked
                        ? 'text-slate-900 dark:text-white font-medium'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {language === 'hi' ? item.hi : item.en}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Documents & Application Steps */}
        <div className="lg:col-span-6 space-y-6">
          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-600" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Required Documents
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
              {DOCUMENTS.map((docItem) => (
                <li key={docItem}>{docItem}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              6-Step Portal Application Flow
            </h2>
            <ol className="space-y-3">
              {STEPS.map((stepText, idx) => (
                <li key={stepText} className="flex items-start gap-3 text-sm">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-mono-num text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {stepText}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
};

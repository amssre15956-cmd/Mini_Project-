import React from 'react';
import { ArrowRight, Sun, ShieldCheck, IndianRupee } from 'lucide-react';
import { LanguageCode } from '../types/solar';
import { t } from '../utils/i18n';

interface OnboardingViewProps {
  language: LanguageCode;
  onToggleLanguage: (lang: LanguageCode) => void;
  onGetStarted: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  language,
  onToggleLanguage,
  onGetStarted,
}) => {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/src/assets/images/solar_app_icon_1795769122098.jpg"
            alt="Solar Saathi icon"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-800"
          />
          <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
            {t(language, 'appName')}
          </span>
        </div>

        <div
          className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800"
          role="group"
          aria-label="Language selector"
        >
          <button
            type="button"
            onClick={() => onToggleLanguage('en')}
            className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              language === 'en'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onToggleLanguage('hi')}
            className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              language === 'hi'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            हिन्दी
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 tracking-tight">
            {t(language, 'tagline')}
          </p>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
            {language === 'hi'
              ? 'अपने घर की छत के लिए सही सोलर प्लांट और सरकारी सब्सिडी जानें'
              : 'Plan the right rooftop solar system for your Indian home'}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            {language === 'hi'
              ? 'बिजली बिल और छत के क्षेत्रफल के आधार पर सटीक kW क्षमता, पीएम सूर्य घर सब्सिडी, मासिक बचत और नजदीकी सोलर विक्रेताओं की जानकारी पाएं।'
              : 'Estimate required kW capacity, 25-year electricity bill savings, PM Surya Ghar central subsidy up to ₹78,000, and connect with solar installers near you.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <Sun className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {language === 'hi' ? 'सटीक kW गणना' : 'Smart Sizing'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {language === 'hi' ? 'ऑफलाइन भी काम करता है' : 'Works offline anytime'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <IndianRupee className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {language === 'hi' ? '₹78,000 तक सब्सिडी' : 'Up to ₹78,000'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {language === 'hi' ? 'पीएम सूर्य घर योजना' : 'PM Surya Ghar guide'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <ShieldCheck className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {language === 'hi' ? 'बचत ट्रैकर' : 'Savings Tracker'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {language === 'hi' ? 'अनुमान बनाम वास्तविक बिल' : 'Compare actual bills'}
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white font-semibold text-base transition-all shadow-sm whitespace-nowrap shrink-0"
            >
              {t(language, 'getStarted')}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 aspect-[4/3]">
            <img
              src="/src/assets/images/solar_onboarding_illustration_1795769121526.jpg"
              alt="Indian home powered by rooftop solar panels"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </main>
    </div>
  );
};

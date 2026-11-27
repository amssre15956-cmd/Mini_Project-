import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { LEARN_TOPICS, SOLAR_FAQS } from '../data/learnContent';
import { LanguageCode } from '../types/solar';

interface LearnViewProps {
  language: LanguageCode;
}

export const LearnView: React.FC<LearnViewProps> = ({ language }) => {
  const [expandedTopicId, setExpandedTopicId] = useState<string>(LEARN_TOPICS[0].id);
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(SOLAR_FAQS[0].id);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="lg:col-span-6 p-6 sm:p-8 space-y-3">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {language === 'hi' ? 'सोलर ज्ञान गाइड' : 'Solar Knowledge Guide'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white [text-wrap:balance]">
            {language === 'hi'
              ? 'रूफटॉप सोलर और नेट मीटरिंग को आसानी से समझें'
              : 'Understand Rooftop Solar, Net Metering & Hardware'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {language === 'hi'
              ? 'ऑन-ग्रिड, ऑफ-ग्रिड, हाइब्रिड सिस्टम, सोलर पैनल के प्रकार, रखरखाव और आम सवालों के स्पष्ट जवाब पढ़ें।'
              : 'Short, practical guides on how rooftop photovoltaic systems work, choosing the right panels and inverter, net metering credits, and common myths.'}
          </p>
        </div>

        <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-950 aspect-[4/3] lg:aspect-auto lg:h-full">
          <img
            src="/src/assets/images/solar_learn_netmetering_1795769122865.jpg"
            alt="Diagram of rooftop solar panels, inverter, and bi-directional net meter"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Educational Topic Cards */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          {language === 'hi' ? 'मुख्य सोलर गाइड' : 'Core Solar Guides'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LEARN_TOPICS.map((topic) => {
            const isOpen = expandedTopicId === topic.id;
            const title = language === 'hi' ? topic.titleHi : topic.title;
            const summary = language === 'hi' ? topic.summaryHi : topic.summary;
            const points = language === 'hi' ? topic.keyPointsHi : topic.keyPoints;

            return (
              <div
                key={topic.id}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {topic.category}
                    </span>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                      {title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedTopicId(isOpen ? '' : topic.id)}
                    aria-expanded={isOpen}
                    aria-label={`Toggle details for ${title}`}
                    className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
                  >
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </button>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {summary}
                </p>

                {isOpen && (
                  <ul className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                    {points.map((pt) => (
                      <li key={pt} className="leading-relaxed">
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* System Comparison Table */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 overflow-x-auto">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          {language === 'hi'
            ? 'ऑन-ग्रिड, ऑफ-ग्रिड और हाइब्रिड सिस्टम की तुलना'
            : 'On-Grid vs. Off-Grid vs. Hybrid Quick Comparison'}
        </h2>
        <table className="w-full text-left border-collapse text-sm min-w-[540px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <th className="py-3 pr-4 font-semibold">Feature</th>
              <th className="py-3 px-4 font-semibold">On-Grid</th>
              <th className="py-3 px-4 font-semibold">Off-Grid</th>
              <th className="py-3 pl-4 font-semibold">Hybrid</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            <tr>
              <td className="py-3 pr-4 font-medium">Battery Needed</td>
              <td className="py-3 px-4">No</td>
              <td className="py-3 px-4">Yes (Essential)</td>
              <td className="py-3 pl-4">Yes</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium">PM Surya Ghar Subsidy</td>
              <td className="py-3 px-4 text-emerald-700 dark:text-emerald-400 font-semibold">
                Eligible
              </td>
              <td className="py-3 px-4">Not Eligible</td>
              <td className="py-3 pl-4">Grid-tied component only</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium">Power Cut Backup</td>
              <td className="py-3 px-4">No (Anti-islanding)</td>
              <td className="py-3 px-4">Yes</td>
              <td className="py-3 pl-4">Yes</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium">Typical 3 kW Cost</td>
              <td className="py-3 px-4 font-mono-num">₹1.65L – ₹1.95L</td>
              <td className="py-3 px-4 font-mono-num">₹2.40L – ₹2.90L</td>
              <td className="py-3 pl-4 font-mono-num">₹2.60L – ₹3.30L</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* FAQs */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {SOLAR_FAQS.map((faq) => {
            const isOpen = expandedFaqId === faq.id;
            const qText = language === 'hi' ? faq.questionHi : faq.question;
            const aText = language === 'hi' ? faq.answerHi : faq.answer;

            return (
              <div key={faq.id} className="py-2">
                <button
                  type="button"
                  onClick={() => setExpandedFaqId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[48px] py-2 text-left flex items-center justify-between gap-4 font-semibold text-sm text-slate-900 dark:text-white"
                >
                  <span>{qText}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 shrink-0 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <p className="pb-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {aText}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

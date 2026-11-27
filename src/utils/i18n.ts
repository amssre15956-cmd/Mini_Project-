import { LanguageCode } from '../types/solar';

export const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    appName: 'Solar Saathi',
    tagline: 'Your Solar Rooftop Advisor',
    getStarted: 'Get Started',
    home: 'Home',
    calculator: 'Calculator',
    subsidy: 'Subsidy',
    vendors: 'Vendors',
    learn: 'Learn',
    profileSettings: 'Profile & Settings',
    recommendedCapacity: 'Recommended Capacity',
    monthlySavings: 'Est. Monthly Savings',
    systemCost: 'Net Cost After Subsidy',
    subsidyAmount: 'PM Surya Ghar Subsidy',
    paybackPeriod: 'Payback Period',
    quickActions: 'Quick Actions',
    runCalculator: 'Calculate Solar Size',
    logMonthlyBill: 'Log Monthly Bill',
    checkSubsidy: 'PM Surya Ghar Guide',
    findVendors: 'Explore Vendors',
    saveCalculation: 'Save Calculation',
    savedSuccess: 'Calculation saved to your dashboard.',
    requestQuote: 'Request Quote',
    estimateDisclaimer:
      'All figures are transparent estimates based on standard Indian solar irradiation and DISCOM tariffs. Please obtain final site-survey quotes from certified MNRE/DISCOM-empaneled vendors.',
    sampleVendorNotice:
      'Sample Vendor Directory: Listed installers are realistic demonstration entries. Confirm DISCOM empanelment on the official PM Surya Ghar portal before signing a contract.',
    languageLabel: 'Language',
    darkModeLabel: 'Dark Mode',
    reminderLabel: 'Monthly Bill Update Reminder',
    aboutTitle: 'About Solar Saathi',
    logout: 'Log Out',
  },
  hi: {
    appName: 'सोलर साथी',
    tagline: 'आपका रूफटॉप सोलर सलाहकार',
    getStarted: 'शुरू करें',
    home: 'होम',
    calculator: 'कैलकुलेटर',
    subsidy: 'सब्सिडी',
    vendors: 'विक्रेता',
    learn: 'जानकारी',
    profileSettings: 'प्रोफ़ाइल और सेटिंग्स',
    recommendedCapacity: 'अनुशंसित क्षमता',
    monthlySavings: 'मासिक बचत (अनुमानित)',
    systemCost: 'सब्सिडी के बाद शुद्ध लागत',
    subsidyAmount: 'पीएम सूर्य घर सब्सिडी',
    paybackPeriod: 'लागत वसूली अवधि',
    quickActions: 'त्वरित कार्य',
    runCalculator: 'सोलर कैलकुलेटर चलाएं',
    logMonthlyBill: 'मासिक बिल जोड़ें',
    checkSubsidy: 'पीएम सूर्य घर गाइड',
    findVendors: 'सोलर विक्रेता देखें',
    saveCalculation: 'गणना सहेजें',
    savedSuccess: 'गणना आपके डैशबोर्ड में सहेजी गई।',
    requestQuote: 'कोटेशन मांगें',
    estimateDisclaimer:
      'सभी आंकड़े मानक भारतीय सौर विकिरण और राज्य बिजली दरों पर आधारित अनुमान हैं। अंतिम कोटेशन के लिए प्रमाणित एमएनआरई/डिस्कॉम विक्रेता से साइट सर्वे कराएं।',
    sampleVendorNotice:
      'नमूना विक्रेता सूची: ये प्रविष्टियां प्रदर्शन के लिए हैं। अनुबंध से पहले आधिकारिक पीएम सूर्य घर पोर्टल पर विक्रेता की मान्यता अवश्य जांचें।',
    languageLabel: 'भाषा (Language)',
    darkModeLabel: 'डार्क मोड',
    reminderLabel: 'मासिक बिजली बिल अनुस्मारक',
    aboutTitle: 'सोलर साथी के बारे में',
    logout: 'लॉग आउट',
  },
};

export function t(lang: LanguageCode, key: string): string {
  return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
}

import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { BookOpen, Calculator, Home, Landmark, Store, User } from 'lucide-react';
import { AuthProfileView } from './components/AuthProfileView';
import { CalculatorView } from './components/CalculatorView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeDashboard } from './components/HomeDashboard';
import { LearnView } from './components/LearnView';
import { OnboardingView } from './components/OnboardingView';
import { ProfileSettingsModal } from './components/ProfileSettingsModal';
import { SubsidyView } from './components/SubsidyView';
import { VendorsView } from './components/VendorsView';
import { auth, logoutFirebase, testFirestoreConnection } from './services/firebase';
import {
  canUseCloudSync,
  deleteCloudBill,
  deleteCloudCalculation,
  DEMO_PROFILE,
  fetchCloudBills,
  fetchCloudCalculations,
  fetchCloudProfile,
  fetchCloudQuotes,
  getOnboarded,
  loadLocalBills,
  loadLocalCalculations,
  loadLocalProfile,
  loadLocalQuotes,
  loadSubsidyChecklist,
  saveCloudBill,
  saveCloudCalculation,
  saveCloudQuote,
  saveLocalBills,
  saveLocalCalculations,
  saveLocalProfile,
  saveLocalQuotes,
  saveSubsidyChecklist,
  setOnboarded,
  upsertCloudProfile,
} from './services/storageService';
import {
  AppTab,
  LanguageCode,
  MonthlyBillEntry,
  QuoteRequest,
  SolarRecommendation,
  UserProfile,
} from './types/solar';
import { t } from './utils/i18n';
import { calculateSolarRecommendation } from './utils/solarCalculator';

const DEFAULT_CALCULATION: SolarRecommendation = calculateSolarRecommendation(
  {
    label: '3 kW Home Rooftop Estimate',
    monthlyBillInr: 3060,
    monthlyKwhOverride: 360,
    rooftopArea: 380,
    areaUnit: 'sqft',
    roofType: 'RCC',
    state: 'Maharashtra',
    city: 'Pune',
    tariffPerUnit: 8.5,
    costPerKw: 60000,
  },
  DEMO_PROFILE.uid
);

function SolarSaathiApp() {
  const isAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [hasOnboarded, setHasOnboarded] = useState<boolean>(() =>
    isAutostart ? true : getOnboarded()
  );
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    const existing = loadLocalProfile();
    if (existing) return existing;
    return isAutostart ? DEMO_PROFILE : null;
  });
  const [language, setLanguage] = useState<LanguageCode>(profile?.language || 'en');
  const [darkMode, setDarkMode] = useState<boolean>(profile?.darkMode || false);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [calcSubView, setCalcSubView] = useState<'estimator' | 'tracker'>('estimator');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [reminderDismissed, setReminderDismissed] = useState(false);

  const [savedCalculations, setSavedCalculations] = useState<SolarRecommendation[]>(() => {
    const local = loadLocalCalculations();
    return local.length > 0 ? local : [DEFAULT_CALCULATION];
  });
  const [activeCalculation, setActiveCalculation] = useState<SolarRecommendation>(() => {
    const local = loadLocalCalculations();
    return local.length > 0 ? local[0] : DEFAULT_CALCULATION;
  });
  const [bills, setBills] = useState<MonthlyBillEntry[]>(() => loadLocalBills());
  const [quoteRequests, setQuoteRequests] = useState<QuoteRequest[]>(() => loadLocalQuotes());
  const [subsidyChecklist, setSubsidyChecklist] = useState<Record<string, boolean>>(() =>
    loadSubsidyChecklist()
  );

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Verify Firestore connection on boot and sync verified Firebase users
  useEffect(() => {
    void testFirestoreConnection();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && firebaseUser.emailVerified) {
        try {
          const cloudProfile = await fetchCloudProfile(firebaseUser.uid);
          if (cloudProfile) {
            setProfile(cloudProfile);
            setLanguage(cloudProfile.language);
            setDarkMode(cloudProfile.darkMode);
            saveLocalProfile(cloudProfile);
            setHasOnboarded(true);
            setOnboarded(true);
          }

          const [cloudCalcs, cloudBills, cloudQuotes] = await Promise.all([
            fetchCloudCalculations(firebaseUser.uid),
            fetchCloudBills(firebaseUser.uid),
            fetchCloudQuotes(firebaseUser.uid),
          ]);
          if (cloudCalcs.length > 0) {
            setSavedCalculations(cloudCalcs);
            setActiveCalculation(cloudCalcs[0]);
            saveLocalCalculations(cloudCalcs);
          }
          if (cloudBills.length > 0) {
            setBills(cloudBills);
            saveLocalBills(cloudBills);
          }
          if (cloudQuotes.length > 0) {
            setQuoteRequests(cloudQuotes);
            saveLocalQuotes(cloudQuotes);
          }
        } catch {
          // Local storage remains available offline
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const handleGetStarted = () => {
    setHasOnboarded(true);
    setOnboarded(true);
  };

  const handleCompleteAuth = async (newProfile: UserProfile) => {
    const syncedProfile: UserProfile = {
      ...newProfile,
      language,
      darkMode,
    };
    setProfile(syncedProfile);
    saveLocalProfile(syncedProfile);
    setHasOnboarded(true);
    setOnboarded(true);

    if (canUseCloudSync()) {
      try {
        await upsertCloudProfile(syncedProfile);
      } catch {
        // Offline fallback already persisted locally
      }
    }
  };

  const handleUpdateProfile = async (updated: UserProfile) => {
    setProfile(updated);
    setLanguage(updated.language);
    setDarkMode(updated.darkMode);
    saveLocalProfile(updated);

    if (canUseCloudSync()) {
      try {
        await upsertCloudProfile(updated);
      } catch {
        // Local persistence intact
      }
    }
  };

  const handleLogout = async () => {
    try {
      await logoutFirebase();
    } catch {
      // Ignore if offline demo session
    }
    saveLocalProfile(null);
    setProfile(null);
    setProfileModalOpen(false);
    setActiveTab('home');
  };

  const handleSaveCalculation = async (calc: SolarRecommendation) => {
    const updated = [calc, ...savedCalculations.filter((c) => c.id !== calc.id)];
    setSavedCalculations(updated);
    setActiveCalculation(calc);
    saveLocalCalculations(updated);

    if (canUseCloudSync() && profile) {
      try {
        await saveCloudCalculation(profile.uid, calc);
      } catch {
        // Stored locally
      }
    }
  };

  const handleDeleteCalculation = async (id: string) => {
    const updated = savedCalculations.filter((c) => c.id !== id);
    setSavedCalculations(updated);
    saveLocalCalculations(updated);
    if (activeCalculation.id === id && updated.length > 0) {
      setActiveCalculation(updated[0]);
    }
    if (canUseCloudSync() && profile) {
      try {
        await deleteCloudCalculation(profile.uid, id);
      } catch {
        // Local updated
      }
    }
  };

  const handleAddBill = async (bill: MonthlyBillEntry) => {
    const updated = [...bills, bill].sort((a, b) => a.month.localeCompare(b.month));
    setBills(updated);
    saveLocalBills(updated);

    if (canUseCloudSync() && profile) {
      try {
        await saveCloudBill(profile.uid, bill);
      } catch {
        // Stored locally
      }
    }
  };

  const handleDeleteBill = async (id: string) => {
    const updated = bills.filter((b) => b.id !== id);
    setBills(updated);
    saveLocalBills(updated);

    if (canUseCloudSync() && profile) {
      try {
        await deleteCloudBill(profile.uid, id);
      } catch {
        // Local updated
      }
    }
  };

  const handleSubmitQuote = async (quote: QuoteRequest) => {
    const updated = [quote, ...quoteRequests];
    setQuoteRequests(updated);
    saveLocalQuotes(updated);

    if (canUseCloudSync() && profile) {
      try {
        await saveCloudQuote(profile.uid, quote);
      } catch {
        // Stored locally
      }
    }
  };

  const handleToggleChecklistItem = (key: string) => {
    const updated = { ...subsidyChecklist, [key]: !subsidyChecklist[key] };
    setSubsidyChecklist(updated);
    saveSubsidyChecklist(updated);
  };

  const handleNavigate = (tab: AppTab, subView?: 'estimator' | 'tracker') => {
    setActiveTab(tab);
    if (tab === 'calculator' && subView) {
      setCalcSubView(subView);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!hasOnboarded) {
    return (
      <OnboardingView
        language={language}
        onToggleLanguage={(lang) => setLanguage(lang)}
        onGetStarted={handleGetStarted}
      />
    );
  }

  if (!profile) {
    return (
      <AuthProfileView
        language={language}
        onCompleteAuth={handleCompleteAuth}
        onBackToWelcome={() => {
          setHasOnboarded(false);
          setOnboarded(false);
        }}
      />
    );
  }

  const navItems: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] =
    [
      { id: 'home', label: t(language, 'home'), icon: Home },
      { id: 'calculator', label: t(language, 'calculator'), icon: Calculator },
      { id: 'subsidy', label: t(language, 'subsidy'), icon: Landmark },
      { id: 'vendors', label: t(language, 'vendors'), icon: Store },
      { id: 'learn', label: t(language, 'learn'), icon: BookOpen },
    ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20 md:pb-10">
      {/* Top App Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left"
          >
            <img
              src="/src/assets/images/solar_app_icon_1795769122098.jpg"
              alt="Solar Saathi"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
            />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
              {t(language, 'appName')}
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`min-h-[40px] px-1 py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-emerald-700 dark:border-emerald-400 text-emerald-800 dark:text-emerald-300 font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Profile Icon in Top-Right Corner */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              aria-label="Open profile and settings"
              className="min-w-[44px] min-h-[44px] rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-100 transition-colors"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'home' && (
          <HomeDashboard
            profile={profile}
            language={language}
            activeCalculation={activeCalculation}
            bills={bills}
            reminderDismissed={reminderDismissed}
            onDismissReminder={() => setReminderDismissed(true)}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'calculator' && (
          <CalculatorView
            profile={profile}
            language={language}
            initialSubView={calcSubView}
            activeCalculation={activeCalculation}
            savedCalculations={savedCalculations}
            bills={bills}
            onSaveCalculation={handleSaveCalculation}
            onSelectCalculation={(calc) => setActiveCalculation(calc)}
            onDeleteCalculation={handleDeleteCalculation}
            onAddBill={handleAddBill}
            onDeleteBill={handleDeleteBill}
          />
        )}

        {activeTab === 'subsidy' && (
          <SubsidyView
            language={language}
            checklist={subsidyChecklist}
            onToggleChecklistItem={handleToggleChecklistItem}
          />
        )}

        {activeTab === 'vendors' && (
          <VendorsView
            profile={profile}
            language={language}
            activeCalculation={activeCalculation}
            quoteRequests={quoteRequests}
            onSubmitQuote={handleSubmitQuote}
          />
        )}

        {activeTab === 'learn' && <LearnView language={language} />}
      </main>

      {/* Mobile Bottom Navigation Bar (5 tabs) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Profile & Settings Modal */}
      {profileModalOpen && (
        <ProfileSettingsModal
          profile={profile}
          savedCalculations={savedCalculations}
          onClose={() => setProfileModalOpen(false)}
          onUpdateProfile={handleUpdateProfile}
          onSelectCalculation={(calc) => {
            setActiveCalculation(calc);
            setActiveTab('home');
          }}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SolarSaathiApp />
    </ErrorBoundary>
  );
}

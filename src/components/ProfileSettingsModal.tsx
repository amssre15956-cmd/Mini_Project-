import React, { useState } from 'react';
import {
  Bell,
  Bookmark,
  Info,
  Languages,
  LogOut,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';
import { INDIAN_STATES, getStateMeta } from '../data/indianStates';
import { LanguageCode, SolarRecommendation, UserProfile } from '../types/solar';
import { formatInr } from '../utils/solarCalculator';
import { t } from '../utils/i18n';

interface ProfileSettingsModalProps {
  profile: UserProfile;
  savedCalculations: SolarRecommendation[];
  onClose: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onSelectCalculation: (calc: SolarRecommendation) => void;
  onLogout: () => void;
}

export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({
  profile,
  savedCalculations,
  onClose,
  onUpdateProfile,
  onSelectCalculation,
  onLogout,
}) => {
  const [section, setSection] = useState<'settings' | 'about'>('settings');

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [stateName, setStateName] = useState(profile.state);
  const [city, setCity] = useState(profile.city);
  const [discom, setDiscom] = useState(profile.discom);
  const [reminderEnabled, setReminderEnabled] = useState(profile.reminderEnabled);
  const [reminderDay, setReminderDay] = useState(profile.reminderDay);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const stateMeta = getStateMeta(stateName);

  const handleStateChange = (newState: string) => {
    setStateName(newState);
    const meta = getStateMeta(newState);
    setCity(meta.majorCities[0]);
    setDiscom(meta.discoms[0]);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name: name.trim() || profile.name,
      phone: phone.trim(),
      state: stateName,
      city: city.trim() || stateMeta.majorCities[0],
      discom: discom.trim() || stateMeta.discoms[0],
      reminderEnabled,
      reminderDay,
    });
    setSavedToast('Profile & reminder preferences updated.');
  };

  const handleToggleLanguage = (lang: LanguageCode) => {
    onUpdateProfile({
      ...profile,
      language: lang,
    });
  };

  const handleToggleDarkMode = () => {
    onUpdateProfile({
      ...profile,
      darkMode: !profile.darkMode,
    });
  };

  const handleReminderNotificationTest = async () => {
    if ('Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          new Notification('Solar Saathi Reminder', {
            body: `Time to log your monthly DISCOM electricity bill and check solar savings!`,
          });
          setSavedToast('Browser reminder notification sent!');
          return;
        }
      } catch {
        // Fallback to inline confirmation below
      }
    }
    setSavedToast(
      `In-app reminder active: you will see a bill update prompt on day ${reminderDay} each month.`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2
                id="profile-modal-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                {t(profile.language, 'profileSettings')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {profile.email} {profile.isDemo ? '· Offline / Demo Mode' : '· Cloud Sync'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile and settings"
            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Switch */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setSection('settings')}
            className={`min-h-[44px] rounded-lg text-sm font-semibold flex items-center justify-center gap-2 ${
              section === 'settings'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <User className="w-4 h-4" />
            Profile & Preferences
          </button>
          <button
            type="button"
            onClick={() => setSection('about')}
            className={`min-h-[44px] rounded-lg text-sm font-semibold flex items-center justify-center gap-2 ${
              section === 'about'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Info className="w-4 h-4" />
            {t(profile.language, 'aboutTitle')}
          </button>
        </div>

        {savedToast && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200">
            {savedToast}
          </div>
        )}

        {section === 'settings' ? (
          <div className="space-y-6">
            {/* Language & Dark Mode Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Languages className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>{t(profile.language, 'languageLabel')}</span>
                </div>
                <div className="inline-flex rounded-lg bg-slate-200 dark:bg-slate-800 p-0.5">
                  <button
                    type="button"
                    onClick={() => handleToggleLanguage('en')}
                    className={`min-h-[34px] px-2.5 rounded-md text-xs font-semibold ${
                      profile.language === 'en'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleLanguage('hi')}
                    className={`min-h-[34px] px-2.5 rounded-md text-xs font-semibold ${
                      profile.language === 'hi'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    हिन्दी
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleDarkMode}
                aria-pressed={profile.darkMode}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-sm font-medium hover:border-slate-300 dark:hover:border-slate-700"
              >
                <span className="flex items-center gap-2">
                  {profile.darkMode ? (
                    <Moon className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Sun className="w-4 h-4 text-amber-600" />
                  )}
                  {t(profile.language, 'darkModeLabel')}
                </span>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {profile.darkMode ? 'On' : 'Off'}
                </span>
              </button>
            </div>

            {/* Edit Profile Form */}
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="settings-name" className="block text-xs font-medium">
                    Full Name
                  </label>
                  <input
                    id="settings-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="settings-phone" className="block text-xs font-medium">
                    Phone Number
                  </label>
                  <input
                    id="settings-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="settings-state" className="block text-xs font-medium">
                    State
                  </label>
                  <select
                    id="settings-state"
                    value={stateName}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s.state} value={s.state}>
                        {s.state}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="settings-city" className="block text-xs font-medium">
                    City
                  </label>
                  <input
                    id="settings-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="settings-discom" className="block text-xs font-medium">
                  Electricity Distribution Company (DISCOM)
                </label>
                <select
                  id="settings-discom"
                  value={discom}
                  onChange={(e) => setDiscom(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                >
                  {stateMeta.discoms.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                  <option value="Other State DISCOM">Other State DISCOM</option>
                </select>
              </div>

              {/* Monthly Bill Reminder Settings */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Bell className="w-4 h-4 text-amber-600" />
                    <span>{t(profile.language, 'reminderLabel')}</span>
                  </div>
                  <input
                    type="checkbox"
                    aria-label="Enable monthly bill reminder"
                    checked={reminderEnabled}
                    onChange={(e) => setReminderEnabled(e.target.checked)}
                    className="w-5 h-5 accent-emerald-700"
                  />
                </div>

                {reminderEnabled && (
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <label className="flex items-center gap-2">
                      <span>Remind on day</span>
                      <input
                        type="number"
                        min={1}
                        max={28}
                        value={reminderDay}
                        onChange={(e) =>
                          setReminderDay(Math.min(28, Math.max(1, Number(e.target.value) || 1)))
                        }
                        className="w-16 min-h-[36px] px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
                      />
                      <span>of every month</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleReminderNotificationTest}
                      className="min-h-[36px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Test Reminder
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
              >
                Save Profile Changes
              </button>
            </form>

            {/* Saved Calculations Quick List */}
            <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Bookmark className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Saved Calculations ({savedCalculations.length})</span>
              </div>
              {savedCalculations.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No saved estimates yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {savedCalculations.slice(0, 4).map((calc) => (
                    <button
                      key={calc.id}
                      type="button"
                      onClick={() => {
                        onSelectCalculation(calc);
                        onClose();
                      }}
                      className="w-full min-h-[44px] p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {calc.label} ({calc.recommendedKw} kW)
                      </span>
                      <span className="font-mono-num text-emerald-700 dark:text-emerald-400">
                        {formatInr(calc.netCost)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="w-full min-h-[44px] rounded-xl border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              {t(profile.language, 'logout')}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <img
                src="/src/assets/images/solar_app_icon_1795769122098.jpg"
                alt="Solar Saathi App Icon"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
              />
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Solar Saathi — Solar Rooftop Advisor
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                  Version 1.0.0 · College Mini Project
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-sm">
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                  Project Title
                </span>
                <span className="font-medium text-slate-900 dark:text-white">
                  Solar Saathi: Residential Rooftop Solar Sizing, Subsidy & Savings Advisor
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                  Team Members
                </span>
                <span className="text-slate-700 dark:text-slate-300">
                  Aarav Kulkarni · Sneha Deshmukh · Rohan Patil · Ananya Joshi
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                  College Name
                </span>
                <span className="text-slate-700 dark:text-slate-300">
                  Department of Computer Engineering, Savitribai Phule Institute of Technology
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                  Project Guide
                </span>
                <span className="text-slate-700 dark:text-slate-300">
                  Prof. Rajeshwar Nair (Associate Professor)
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Includes full Flutter + Firebase Android project source code and setup documentation in
              the project repository for Android Studio / emulator deployment.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

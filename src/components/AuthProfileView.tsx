import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail, Lock, User, MapPin, Phone, Zap } from 'lucide-react';
import { INDIAN_STATES, getStateMeta } from '../data/indianStates';
import { LanguageCode, UserProfile } from '../types/solar';
import {
  loginWithEmail,
  registerWithEmail,
  signInWithGooglePopup,
} from '../services/firebase';
import { t } from '../utils/i18n';

interface AuthProfileViewProps {
  language: LanguageCode;
  initialProfile?: UserProfile | null;
  onCompleteAuth: (profile: UserProfile) => void;
  onBackToWelcome?: () => void;
}

export const AuthProfileView: React.FC<AuthProfileViewProps> = ({
  language,
  initialProfile,
  onCompleteAuth,
  onBackToWelcome,
}) => {
  const [step, setStep] = useState<'auth' | 'profile'>(initialProfile ? 'profile' : 'auth');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState(initialProfile?.email || '');
  const [password, setPassword] = useState('');
  const [authUid, setAuthUid] = useState(initialProfile?.uid || '');

  const [name, setName] = useState(initialProfile?.name || '');
  const [phone, setPhone] = useState(initialProfile?.phone || '');
  const [stateName, setStateName] = useState(initialProfile?.state || 'Maharashtra');
  const [city, setCity] = useState(initialProfile?.city || 'Pune');
  const [discom, setDiscom] = useState(
    initialProfile?.discom || getStateMeta('Maharashtra').discoms[0]
  );

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const stateMeta = getStateMeta(stateName);

  const handleStateChange = (newState: string) => {
    setStateName(newState);
    const meta = getStateMeta(newState);
    setCity(meta.majorCities[0]);
    setDiscom(meta.discoms[0]);
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setIsLoading(true);
    try {
      const cred = await signInWithGooglePopup();
      const user = cred.user;
      setAuthUid(user.uid);
      setEmail(user.email || '');
      setName(user.displayName || name || 'Solar Homeowner');
      setStep('profile');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Google Sign-In failed.';
      if (message.includes('popup-closed-by-user')) {
        setErrorMsg('Google sign-in popup was closed before completing.');
      } else {
        setErrorMsg(
          'Google sign-in could not be completed in this browser. You can use Email/Password or Demo Household mode below.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      if (authMode === 'register') {
        const cred = await registerWithEmail(
          email.trim(),
          password,
          name.trim() || email.split('@')[0]
        );
        setAuthUid(cred.user.uid);
        setInfoMsg(
          'Account created! Verify your email to sync with Cloud Firestore, or complete your profile now (saved locally until verified).'
        );
        setStep('profile');
      } else {
        const cred = await loginWithEmail(email.trim(), password);
        setAuthUid(cred.user.uid);
        setName(cred.user.displayName || name || email.split('@')[0]);
        setStep('profile');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setErrorMsg(
          'Email/Password sign-in is not yet enabled in the Firebase Console (Authentication > Sign-in method > Email/Password). Use Google Sign-In or Continue as Demo Household below.'
        );
      } else if (msg.includes('email-already-in-use')) {
        setErrorMsg('This email is already registered. Switch to Login to sign in.');
      } else if (msg.includes('invalid-credential') || msg.includes('wrong-password')) {
        setErrorMsg('Incorrect email or password. Please check and try again.');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!city.trim()) {
      setErrorMsg('Please enter your city.');
      return;
    }
    const cleanPhone = phone.trim();
    if (cleanPhone && cleanPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    const uid = authUid || `local_${Date.now()}`;
    onCompleteAuth({
      uid,
      name: name.trim(),
      email: email.trim() || 'household@solarsaathi.in',
      phone: cleanPhone,
      city: city.trim(),
      state: stateName,
      discom: discom.trim() || stateMeta.discoms[0],
      language,
      darkMode: false,
      reminderEnabled: true,
      reminderDay: 5,
      isDemo: !authUid,
    });
  };

  const handleDemoStart = () => {
    onCompleteAuth({
      uid: 'demo_household_pune',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@example.in',
      phone: '+91 98230 11223',
      city: 'Pune',
      state: 'Maharashtra',
      discom: 'MSEDCL (Mahavitaran)',
      language,
      darkMode: false,
      reminderEnabled: true,
      reminderDay: 5,
      isDemo: true,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-center px-4 py-8">
      <div className="max-w-lg w-full mx-auto space-y-6">
        {onBackToWelcome && (
          <button
            type="button"
            onClick={onBackToWelcome}
            className="inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        )}

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/images/solar_app_icon_1795769122098.jpg"
              alt="Solar Saathi"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
            />
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {step === 'auth'
                  ? authMode === 'register'
                    ? 'Create Household Account'
                    : 'Welcome Back'
                  : 'Complete Household Profile'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t(language, 'appName')} · {t(language, 'tagline')}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-sm text-red-800 dark:text-red-200"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-sm text-emerald-800 dark:text-emerald-200">
              {infoMsg}
            </div>
          )}

          {step === 'auth' ? (
            <div className="space-y-5">
              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMsg(null);
                  }}
                  className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                    authMode === 'register'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Sign Up
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setErrorMsg(null);
                  }}
                  className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                    authMode === 'login'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Login
                </button>
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-4">
                {authMode === 'register' && (
                  <div className="space-y-1.5">
                    <label htmlFor="auth-name" className="block text-sm font-medium">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        id="auth-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Priya Kulkarni"
                        className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="auth-email" className="block text-sm font-medium">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="auth-password" className="block text-sm font-medium">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      id="auth-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-sm transition-colors"
                >
                  {isLoading
                    ? 'Please wait...'
                    : authMode === 'register'
                      ? 'Continue with Email'
                      : 'Sign In'}
                </button>
              </form>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink mx-3 text-xs text-slate-500 dark:text-slate-400">
                  or continue with
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors"
                >
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center">
                    G
                  </span>
                  Sign in with Google
                </button>

                <button
                  type="button"
                  onClick={() => setStep('profile')}
                  className="w-full min-h-[44px] rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100/80 dark:hover:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-sm font-semibold transition-colors"
                >
                  Create Offline Household Profile
                </button>

                <button
                  type="button"
                  onClick={handleDemoStart}
                  className="w-full min-h-[44px] text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline underline-offset-4"
                >
                  Try Instant Demo Household (Pune, MSEDCL)
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="profile-name" className="block text-sm font-medium">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    id="profile-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="profile-state" className="block text-sm font-medium">
                    State *
                  </label>
                  <select
                    id="profile-state"
                    value={stateName}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s.state} value={s.state}>
                        {s.state}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="profile-city" className="block text-sm font-medium">
                    City *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      id="profile-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Pune"
                      className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-phone" className="block text-sm font-medium">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-discom" className="block text-sm font-medium">
                  Electricity Distribution Company (DISCOM)
                </label>
                <div className="relative">
                  <Zap className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <select
                    id="profile-discom"
                    value={discom}
                    onChange={(e) => setDiscom(e.target.value)}
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {stateMeta.discoms.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                    <option value="Other State DISCOM">Other State DISCOM</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('auth')}
                  className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Save & Open Dashboard
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  MonthlyBillEntry,
  QuoteRequest,
  SolarRecommendation,
  UserProfile,
} from '../types/solar';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const STORAGE_KEYS = {
  profile: 'solar_saathi_profile_v1',
  calculations: 'solar_saathi_calculations_v1',
  bills: 'solar_saathi_bills_v1',
  quotes: 'solar_saathi_quotes_v1',
  checklist: 'solar_saathi_subsidy_checklist_v1',
  onboarded: 'solar_saathi_onboarded_v1',
};

export const DEMO_PROFILE: UserProfile = {
  uid: 'demo_household_pune',
  name: 'Aarav Sharma',
  email: 'aarav.sharma@example.in',
  phone: '+91 98230 11223',
  city: 'Pune',
  state: 'Maharashtra',
  discom: 'MSEDCL (Mahavitaran)',
  language: 'en',
  darkMode: false,
  reminderEnabled: true,
  reminderDay: 5,
  isDemo: true,
};

export const SEED_BILLS: MonthlyBillEntry[] = [
  {
    id: 'bill_seed_1',
    userId: 'demo_household_pune',
    month: '2026-07',
    actualBillInr: 920,
    actualKwh: 110,
    estimatedBillWithoutSolarInr: 3150,
    estimatedSavingsInr: 2380,
    actualSavingsInr: 2230,
    notes: 'Monsoon cloud cover reduced afternoon generation slightly.',
    createdAt: '2026-07-31T10:00:00.000Z',
  },
  {
    id: 'bill_seed_2',
    userId: 'demo_household_pune',
    month: '2026-08',
    actualBillInr: 780,
    actualKwh: 92,
    estimatedBillWithoutSolarInr: 3150,
    estimatedSavingsInr: 2380,
    actualSavingsInr: 2370,
    notes: 'Net meter credit adjusted smoothly.',
    createdAt: '2026-08-31T10:00:00.000Z',
  },
  {
    id: 'bill_seed_3',
    userId: 'demo_household_pune',
    month: '2026-09',
    actualBillInr: 640,
    actualKwh: 75,
    estimatedBillWithoutSolarInr: 3150,
    estimatedSavingsInr: 2380,
    actualSavingsInr: 2510,
    notes: 'Cleaned panels bi-weekly; clear post-monsoon sun.',
    createdAt: '2026-09-30T10:00:00.000Z',
  },
  {
    id: 'bill_seed_4',
    userId: 'demo_household_pune',
    month: '2026-10',
    actualBillInr: 520,
    actualKwh: 61,
    estimatedBillWithoutSolarInr: 3150,
    estimatedSavingsInr: 2380,
    actualSavingsInr: 2630,
    notes: 'Festival lighting covered by exported daytime units.',
    createdAt: '2026-10-31T10:00:00.000Z',
  },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable
  }
}

export function canUseCloudSync(): boolean {
  const user = auth.currentUser;
  return Boolean(user && user.emailVerified);
}

export function getOnboarded(): boolean {
  return safeReadJson<boolean>(STORAGE_KEYS.onboarded, false);
}

export function setOnboarded(value: boolean): void {
  safeWriteJson(STORAGE_KEYS.onboarded, value);
}

export function loadLocalProfile(): UserProfile | null {
  return safeReadJson<UserProfile | null>(STORAGE_KEYS.profile, null);
}

export function saveLocalProfile(profile: UserProfile | null): void {
  if (!profile) {
    localStorage.removeItem(STORAGE_KEYS.profile);
    return;
  }
  safeWriteJson(STORAGE_KEYS.profile, profile);
}

export function loadLocalCalculations(): SolarRecommendation[] {
  return safeReadJson<SolarRecommendation[]>(STORAGE_KEYS.calculations, []);
}

export function saveLocalCalculations(items: SolarRecommendation[]): void {
  safeWriteJson(STORAGE_KEYS.calculations, items);
}

export function loadLocalBills(): MonthlyBillEntry[] {
  return safeReadJson<MonthlyBillEntry[]>(STORAGE_KEYS.bills, SEED_BILLS);
}

export function saveLocalBills(items: MonthlyBillEntry[]): void {
  safeWriteJson(STORAGE_KEYS.bills, items);
}

export function loadLocalQuotes(): QuoteRequest[] {
  return safeReadJson<QuoteRequest[]>(STORAGE_KEYS.quotes, []);
}

export function saveLocalQuotes(items: QuoteRequest[]): void {
  safeWriteJson(STORAGE_KEYS.quotes, items);
}

export function loadSubsidyChecklist(): Record<string, boolean> {
  return safeReadJson<Record<string, boolean>>(STORAGE_KEYS.checklist, {
    residential: true,
    discom: true,
    roof: false,
    noPrior: false,
    bank: false,
  });
}

export function saveSubsidyChecklist(state: Record<string, boolean>): void {
  safeWriteJson(STORAGE_KEYS.checklist, state);
}

// Firestore Cloud Sync Operations (strictly adhering to firebase-blueprint.json & rules)
export async function fetchCloudProfile(uid: string): Promise<UserProfile | null> {
  if (!canUseCloudSync()) return null;
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid),
      name: String(data.name),
      email: String(data.email),
      phone: String(data.phone || ''),
      city: String(data.city),
      state: String(data.state),
      discom: String(data.discom || ''),
      language: data.language === 'hi' ? 'hi' : 'en',
      darkMode: Boolean(data.darkMode),
      reminderEnabled: Boolean(data.reminderEnabled),
      reminderDay: Number(data.reminderDay || 5),
      isDemo: false,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function upsertCloudProfile(profile: UserProfile): Promise<void> {
  if (!canUseCloudSync()) return;
  const path = `users/${profile.uid}`;
  try {
    const docRef = doc(db, 'users', profile.uid);
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        uid: profile.uid,
        name: profile.name.slice(0, 100),
        email: profile.email.slice(0, 150),
        phone: (profile.phone || '').slice(0, 20),
        city: profile.city.slice(0, 80),
        state: profile.state.slice(0, 80),
        discom: (profile.discom || '').slice(0, 120),
        language: profile.language,
        darkMode: profile.darkMode,
        reminderEnabled: profile.reminderEnabled,
        reminderDay: Math.min(28, Math.max(1, Math.round(profile.reminderDay))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        name: profile.name.slice(0, 100),
        phone: (profile.phone || '').slice(0, 20),
        city: profile.city.slice(0, 80),
        state: profile.state.slice(0, 80),
        discom: (profile.discom || '').slice(0, 120),
        language: profile.language,
        darkMode: profile.darkMode,
        reminderEnabled: profile.reminderEnabled,
        reminderDay: Math.min(28, Math.max(1, Math.round(profile.reminderDay))),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchCloudCalculations(uid: string): Promise<SolarRecommendation[]> {
  if (!canUseCloudSync()) return [];
  const path = `users/${uid}/calculations`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        id: d.id,
        createdAt:
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toISOString()
            : new Date().toISOString(),
      } as SolarRecommendation;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveCloudCalculation(
  uid: string,
  calc: SolarRecommendation
): Promise<void> {
  if (!canUseCloudSync()) return;
  const path = `users/${uid}/calculations/${calc.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'calculations', calc.id), {
      id: calc.id,
      userId: uid,
      label: calc.label.slice(0, 100),
      state: calc.state.slice(0, 80),
      city: calc.city.slice(0, 80),
      roofType: calc.roofType,
      monthlyBill: calc.monthlyBill,
      monthlyKwh: calc.monthlyKwh,
      tariffPerUnit: calc.tariffPerUnit,
      rooftopAreaSqFt: calc.rooftopAreaSqFt,
      costPerKw: calc.costPerKw,
      recommendedKw: calc.recommendedKw,
      panelCount: Math.round(calc.panelCount),
      requiredAreaSqFt: calc.requiredAreaSqFt,
      monthlyGenKwh: calc.monthlyGenKwh,
      annualGenKwh: calc.annualGenKwh,
      monthlySavings: calc.monthlySavings,
      annualSavings: calc.annualSavings,
      lifetimeSavings25Yr: calc.lifetimeSavings25Yr,
      grossCost: calc.grossCost,
      subsidyAmount: calc.subsidyAmount,
      netCost: calc.netCost,
      paybackYears: calc.paybackYears,
      co2ReductionKgPerYear: calc.co2ReductionKgPerYear,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteCloudCalculation(uid: string, calcId: string): Promise<void> {
  if (!canUseCloudSync()) return;
  const path = `users/${uid}/calculations/${calcId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'calculations', calcId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchCloudBills(uid: string): Promise<MonthlyBillEntry[]> {
  if (!canUseCloudSync()) return [];
  const path = `users/${uid}/monthlyBills`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('month', 'asc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        id: d.id,
        createdAt:
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toISOString()
            : new Date().toISOString(),
      } as MonthlyBillEntry;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveCloudBill(uid: string, bill: MonthlyBillEntry): Promise<void> {
  if (!canUseCloudSync()) return;
  const path = `users/${uid}/monthlyBills/${bill.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'monthlyBills', bill.id), {
      id: bill.id,
      userId: uid,
      month: bill.month.slice(0, 20),
      actualBillInr: bill.actualBillInr,
      actualKwh: bill.actualKwh,
      estimatedBillWithoutSolarInr: bill.estimatedBillWithoutSolarInr,
      estimatedSavingsInr: bill.estimatedSavingsInr,
      actualSavingsInr: bill.actualSavingsInr,
      notes: (bill.notes || '').slice(0, 200),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteCloudBill(uid: string, billId: string): Promise<void> {
  if (!canUseCloudSync()) return;
  const path = `users/${uid}/monthlyBills/${billId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'monthlyBills', billId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchCloudQuotes(uid: string): Promise<QuoteRequest[]> {
  if (!canUseCloudSync()) return [];
  const path = `users/${uid}/quoteRequests`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        id: d.id,
        createdAt:
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toISOString()
            : new Date().toISOString(),
      } as QuoteRequest;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveCloudQuote(uid: string, quote: QuoteRequest): Promise<void> {
  if (!canUseCloudSync()) return;
  const path = `users/${uid}/quoteRequests/${quote.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'quoteRequests', quote.id), {
      id: quote.id,
      userId: uid,
      vendorId: quote.vendorId,
      vendorName: quote.vendorName.slice(0, 120),
      recommendedKw: quote.recommendedKw,
      city: quote.city.slice(0, 80),
      phone: quote.phone.slice(0, 20),
      notes: (quote.notes || '').slice(0, 300),
      status: 'Submitted',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

# Solar Saathi — Solar Rooftop Advisor (Flutter + Firebase Android App)

A complete Material Design 3 Flutter + Firebase Android project for estimating rooftop solar capacity, PM Surya Ghar central subsidy, 25-year savings, monthly bill tracking, and exploring nearby solar installers.

## 1. Full Project Folder Structure

```text
flutter_app/
├── pubspec.yaml
├── README.md
├── assets/
│   ├── vendors.json
│   └── images/
│       └── app_icon.png
└── lib/
    ├── main.dart
    ├── models/
    │   └── solar_models.dart
    ├── services/
    │   ├── solar_calculator_service.dart
    │   └── firebase_service.dart
    ├── providers/
    │   └── solar_provider.dart
    └── screens/
        ├── onboarding_screen.dart
        ├── auth_screen.dart
        ├── home_shell.dart
        ├── home_dashboard_screen.dart
        ├── calculator_screen.dart
        ├── subsidy_screen.dart
        ├── vendors_screen.dart
        ├── learn_screen.dart
        ├── profile_settings_screen.dart
        └── about_screen.dart
```

## 2. Firebase Setup Instructions (Android)
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project named `solar-saathi`.
2. Click **Add App → Android**, enter your Android package name (e.g., `com.college.solarsaathi`), and download `google-services.json`.
3. Place `google-services.json` inside `android/app/google-services.json`.
4. Run `flutterfire configure` (using FlutterFire CLI) to generate `lib/firebase_options.dart`.
5. In Firebase Console → **Authentication → Sign-in method**:
   - Enable **Email/Password**.
   - Enable **Google** (add your debug SHA-1 certificate fingerprint from `./gradlew signingReport`).
6. In Firebase Console → **Firestore Database → Create Database**:
   - Start in Production mode and deploy the hardened `firestore.rules` from the repository root.

## 3. Cloud Firestore Database / Collection Structure
- `users/{userId}`: `{ uid, name, email, phone, city, state, discom, language, darkMode, reminderEnabled, reminderDay, createdAt, updatedAt }`
- `users/{userId}/calculations/{calcId}`: Saved rooftop solar sizing & subsidy estimates
- `users/{userId}/monthlyBills/{billId}`: Logged DISCOM monthly bills for actual vs. estimated savings comparison
- `users/{userId}/quoteRequests/{requestId}`: Submitted vendor quote requests
- `vendors/{vendorId}`: Publicly readable sample solar vendor catalog

## 4. App Icon & Splash Screen Guidance
1. **App Icon (`flutter_launcher_icons`)**:
   - Copy `/src/assets/images/solar_app_icon_*.jpg` to `flutter_app/assets/images/app_icon.png` (1024×1024 PNG).
   - Run `dart run flutter_launcher_icons` to generate `mipmap-mdpi` through `mipmap-xxxhdpi` adaptive icons in `android/app/src/main/res/`.
2. **Splash Screen (`flutter_native_splash`)**:
   - Configure background `#FFFFFF` (dark `#0F172A`) and centered `app_icon.png`.
   - Run `dart run flutter_native_splash:create` to generate Android 12+ SplashScreen API resources.

## 5. Run on Android Studio / Emulator or Physical Android Phone
1. Ensure Flutter SDK (`>=3.22`) and Android Studio (SDK 34+) are installed. Run `flutter doctor`.
2. Inside `flutter_app/`, run:
   ```bash
   flutter pub get
   flutterfire configure
   flutter run
   ```
3. **Physical Phone**: Enable **Developer Options → USB Debugging** on your Android phone, connect via USB, verify with `adb devices`, and run `flutter run --release`.
4. **Build APK for Submission**: Run `flutter build apk --release` (outputs `build/app/outputs/flutter-apk/app-release.apk`).

## 6. Testing Checklist
- [ ] Onboarding screen displays "Solar Saathi", "Your Solar Rooftop Advisor", and navigates on "Get Started".
- [ ] Email/Password registration, Google Sign-In, and profile creation (City, State, Phone, DISCOM) validate empty inputs.
- [ ] Calculator computes `kW = roundToNearestHalf(monthly_kWh / 120)` with minimum `1.0 kW`, 555 W panel count, and 80–100 sq ft/kW area warning.
- [ ] PM Surya Ghar subsidy outputs `₹30,000` (1 kW), `₹60,000` (2 kW), `₹78,000` (3 kW and above).
- [ ] Calculator works offline and saves results to local storage + Firestore when signed in.
- [ ] Savings Tracker logs monthly bills and updates Estimated vs. Actual comparison chart.
- [ ] Vendors directory filters 10 sample vendors by city, budget, capacity, and rating, and submits Quote Requests.
- [ ] Profile & Settings switches English/Hindi, Dark Mode, reminder day, and opens About screen.

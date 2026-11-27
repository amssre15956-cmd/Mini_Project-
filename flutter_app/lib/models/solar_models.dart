class UserProfileModel {
  final String uid;
  final String name;
  final String email;
  final String phone;
  final String city;
  final String state;
  final String discom;
  final String language;
  final bool darkMode;
  final bool reminderEnabled;
  final int reminderDay;

  UserProfileModel({
    required this.uid,
    required this.name,
    required this.email,
    required this.phone,
    required this.city,
    required this.state,
    required this.discom,
    this.language = 'en',
    this.darkMode = false,
    this.reminderEnabled = true,
    this.reminderDay = 5,
  });

  Map<String, dynamic> toMap() => {
        'uid': uid,
        'name': name,
        'email': email,
        'phone': phone,
        'city': city,
        'state': state,
        'discom': discom,
        'language': language,
        'darkMode': darkMode,
        'reminderEnabled': reminderEnabled,
        'reminderDay': reminderDay,
      };

  factory UserProfileModel.fromMap(Map<String, dynamic> map) => UserProfileModel(
        uid: map['uid'] ?? '',
        name: map['name'] ?? '',
        email: map['email'] ?? '',
        phone: map['phone'] ?? '',
        city: map['city'] ?? '',
        state: map['state'] ?? '',
        discom: map['discom'] ?? '',
        language: map['language'] ?? 'en',
        darkMode: map['darkMode'] ?? false,
        reminderEnabled: map['reminderEnabled'] ?? true,
        reminderDay: (map['reminderDay'] ?? 5) as int,
      );
}

class SolarCalculationModel {
  final String id;
  final String userId;
  final String label;
  final String state;
  final String city;
  final String roofType;
  final double monthlyBill;
  final double monthlyKwh;
  final double tariffPerUnit;
  final double rooftopAreaSqFt;
  final double costPerKw;
  final double recommendedKw;
  final int panelCount;
  final double requiredAreaSqFt;
  final double monthlyGenKwh;
  final double annualGenKwh;
  final double monthlySavings;
  final double annualSavings;
  final double lifetimeSavings25Yr;
  final double grossCost;
  final double subsidyAmount;
  final double netCost;
  final double paybackYears;
  final double co2ReductionKgPerYear;

  SolarCalculationModel({
    required this.id,
    required this.userId,
    required this.label,
    required this.state,
    required this.city,
    required this.roofType,
    required this.monthlyBill,
    required this.monthlyKwh,
    required this.tariffPerUnit,
    required this.rooftopAreaSqFt,
    required this.costPerKw,
    required this.recommendedKw,
    required this.panelCount,
    required this.requiredAreaSqFt,
    required this.monthlyGenKwh,
    required this.annualGenKwh,
    required this.monthlySavings,
    required this.annualSavings,
    required this.lifetimeSavings25Yr,
    required this.grossCost,
    required this.subsidyAmount,
    required this.netCost,
    required this.paybackYears,
    required this.co2ReductionKgPerYear,
  });

  Map<String, dynamic> toMap() => {
        'id': id,
        'userId': userId,
        'label': label,
        'state': state,
        'city': city,
        'roofType': roofType,
        'monthlyBill': monthlyBill,
        'monthlyKwh': monthlyKwh,
        'tariffPerUnit': tariffPerUnit,
        'rooftopAreaSqFt': rooftopAreaSqFt,
        'costPerKw': costPerKw,
        'recommendedKw': recommendedKw,
        'panelCount': panelCount,
        'requiredAreaSqFt': requiredAreaSqFt,
        'monthlyGenKwh': monthlyGenKwh,
        'annualGenKwh': annualGenKwh,
        'monthlySavings': monthlySavings,
        'annualSavings': annualSavings,
        'lifetimeSavings25Yr': lifetimeSavings25Yr,
        'grossCost': grossCost,
        'subsidyAmount': subsidyAmount,
        'netCost': netCost,
        'paybackYears': paybackYears,
        'co2ReductionKgPerYear': co2ReductionKgPerYear,
      };
}

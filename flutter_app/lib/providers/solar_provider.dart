import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/solar_models.dart';
import 'solar_calculator_service.dart';

class SolarProvider extends ChangeNotifier {
  UserProfileModel? profile;
  bool darkMode = false;
  String language = 'en';
  List<SolarCalculationModel> savedCalculations = [];
  List<Map<String, dynamic>> monthlyBills = [];
  List<Map<String, dynamic>> vendors = [];

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    darkMode = prefs.getBool('darkMode') ?? false;
    language = prefs.getString('language') ?? 'en';

    final String vendorsJson = await rootBundle.loadString('assets/vendors.json');
    vendors = List<Map<String, dynamic>>.from(jsonDecode(vendorsJson));
    notifyListeners();
  }

  void setThemeMode(bool dark) async {
    darkMode = dark;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('darkMode', dark);
    notifyListeners();
  }

  void setLanguage(String lang) async {
    language = lang;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('language', lang);
    notifyListeners();
  }

  SolarCalculationModel computeOfflineEstimate({
    required double monthlyBill,
    required double areaSqFt,
    required String roofType,
    required String state,
    required String city,
    required double tariff,
  }) {
    return SolarCalculatorService.calculate(
      userId: profile?.uid ?? 'local_user',
      label: '$state Rooftop Plan',
      state: state,
      city: city,
      roofType: roofType,
      monthlyBill: monthlyBill,
      rooftopAreaSqFt: areaSqFt,
      tariffPerUnit: tariff,
    );
  }
}

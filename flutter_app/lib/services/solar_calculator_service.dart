import '../models/solar_models.dart';

class SolarCalculatorService {
  static const int defaultPanelWattage = 555;
  static const double sqFtPerKwMidpoint = 90.0;
  static const double performanceRatio = 0.78;
  static const double co2KgPerKwh = 0.82;

  static double calculateRecommendedKw(double monthlyKwh) {
    if (monthlyKwh <= 0) return 1.0;
    final double raw = monthlyKwh / 120.0;
    final double rounded = (raw * 2).round() / 2.0;
    return rounded < 1.0 ? 1.0 : rounded;
  }

  static double calculatePmSuryaGharSubsidy(double capacityKw) {
    if (capacityKw <= 0) return 0;
    if (capacityKw <= 2) return capacityKw * 30000;
    if (capacityKw <= 3) return (2 * 30000) + ((capacityKw - 2) * 18000);
    return 78000;
  }

  static SolarCalculationModel calculate({
    required String userId,
    required String label,
    required String state,
    required String city,
    required String roofType,
    required double monthlyBill,
    double? monthlyKwhOverride,
    required double rooftopAreaSqFt,
    required double tariffPerUnit,
    double costPerKw = 60000,
    double peakSunHours = 4.7,
  }) {
    final double monthlyKwh = (monthlyKwhOverride != null && monthlyKwhOverride > 0)
        ? monthlyKwhOverride
        : (monthlyBill / tariffPerUnit).clamp(1, 100000);
    final double recommendedKw = calculateRecommendedKw(monthlyKwh);
    final int panelCount = ((recommendedKw * 1000) / defaultPanelWattage).ceil();
    final double requiredAreaSqFt = recommendedKw * sqFtPerKwMidpoint;
    final double roofFactor = (roofType == 'Tiled' || roofType == 'Metal Sheet') ? 0.95 : 1.0;

    final double dailyGen = recommendedKw * peakSunHours * performanceRatio * roofFactor;
    final double monthlyGenKwh = (dailyGen * 30).roundToDouble();
    final double annualGenKwh = (dailyGen * 365).roundToDouble();

    final double monthlySavings = (monthlyGenKwh * tariffPerUnit).roundToDouble();
    final double annualSavings = monthlySavings * 12;
    final double lifetimeSavings25Yr = (annualSavings * 25 * 0.90).roundToDouble();

    final double grossCost = (recommendedKw * costPerKw).roundToDouble();
    final double subsidy = calculatePmSuryaGharSubsidy(recommendedKw).roundToDouble();
    final double netCost = (grossCost - subsidy).clamp(0, double.infinity);
    final double paybackYears =
        double.parse((netCost / (annualSavings > 0 ? annualSavings : 1)).toStringAsFixed(1));
    final double co2KgYear = (annualGenKwh * co2KgPerKwh).roundToDouble();

    return SolarCalculationModel(
      id: 'calc_${DateTime.now().millisecondsSinceEpoch}',
      userId: userId,
      label: label.isEmpty ? '$recommendedKw kW $roofType Rooftop' : label,
      state: state,
      city: city,
      roofType: roofType,
      monthlyBill: monthlyBill,
      monthlyKwh: monthlyKwh,
      tariffPerUnit: tariffPerUnit,
      rooftopAreaSqFt: rooftopAreaSqFt,
      costPerKw: costPerKw,
      recommendedKw: recommendedKw,
      panelCount: panelCount,
      requiredAreaSqFt: requiredAreaSqFt,
      monthlyGenKwh: monthlyGenKwh,
      annualGenKwh: annualGenKwh,
      monthlySavings: monthlySavings,
      annualSavings: annualSavings,
      lifetimeSavings25Yr: lifetimeSavings25Yr,
      grossCost: grossCost,
      subsidyAmount: subsidy,
      netCost: netCost,
      paybackYears: paybackYears,
      co2ReductionKgPerYear: co2KgYear,
    );
  }
}

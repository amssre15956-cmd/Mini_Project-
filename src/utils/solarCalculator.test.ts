import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePmSuryaGharSubsidy,
  calculateRecommendedKw,
  calculateSolarRecommendation,
  convertToSqFt,
  validateCalculatorInput,
} from './solarCalculator';

test('PM Surya Ghar subsidy slabs match official tiers', () => {
  assert.equal(calculatePmSuryaGharSubsidy(0), 0);
  assert.equal(calculatePmSuryaGharSubsidy(1), 30000);
  assert.equal(calculatePmSuryaGharSubsidy(1.5), 45000);
  assert.equal(calculatePmSuryaGharSubsidy(2), 60000);
  assert.equal(calculatePmSuryaGharSubsidy(2.5), 69000);
  assert.equal(calculatePmSuryaGharSubsidy(3), 78000);
  assert.equal(calculatePmSuryaGharSubsidy(5), 78000);
});

test('recommended capacity rounds to nearest 0.5 kW with 1 kW floor', () => {
  assert.equal(calculateRecommendedKw(60), 1);
  assert.equal(calculateRecommendedKw(120), 1);
  assert.equal(calculateRecommendedKw(180), 1.5);
  assert.equal(calculateRecommendedKw(360), 3);
  assert.equal(calculateRecommendedKw(420), 3.5);
});

test('sq m to sq ft conversion works accurately', () => {
  assert.equal(convertToSqFt(100, 'sqft'), 100);
  assert.equal(convertToSqFt(30, 'sqm'), 323);
});

test('full recommendation calculation computes consistent financial & generation outputs', () => {
  const result = calculateSolarRecommendation({
    monthlyBillInr: 3060,
    monthlyKwhOverride: 360,
    rooftopArea: 350,
    areaUnit: 'sqft',
    roofType: 'RCC',
    state: 'Maharashtra',
    city: 'Pune',
    tariffPerUnit: 8.5,
    costPerKw: 60000,
  });

  assert.equal(result.recommendedKw, 3);
  assert.equal(result.panelCount, 6);
  assert.equal(result.requiredAreaSqFt, 270);
  assert.equal(result.areaConstraintWarning, false);
  assert.equal(result.grossCost, 180000);
  assert.equal(result.subsidyAmount, 78000);
  assert.equal(result.netCost, 102000);
  assert.ok(result.monthlyGenKwh > 300);
  assert.ok(result.paybackYears > 1 && result.paybackYears < 10);
  assert.ok(result.co2ReductionKgPerYear > 2000);
});

test('flags area constraint warning when roof is smaller than required shadow-free area', () => {
  const result = calculateSolarRecommendation({
    monthlyBillInr: 4500,
    monthlyKwhOverride: 540,
    rooftopArea: 200,
    areaUnit: 'sqft',
    roofType: 'RCC',
    state: 'Maharashtra',
    city: 'Pune',
    tariffPerUnit: 8.5,
    costPerKw: 60000,
  });

  assert.equal(result.recommendedKw, 4.5);
  assert.equal(result.areaConstraintWarning, true);
  assert.equal(result.maxFeasibleKwByArea, 2);
});

test('input validation catches empty bills and tiny rooftop area', () => {
  const errors = validateCalculatorInput({
    monthlyBillInr: 0,
    monthlyKwhOverride: null,
    rooftopArea: 20,
    areaUnit: 'sqft',
    roofType: 'RCC',
    state: 'Delhi',
    city: 'New Delhi',
    tariffPerUnit: 7,
    costPerKw: 60000,
  });

  assert.ok(errors.monthlyBillInr);
  assert.ok(errors.rooftopArea);
});

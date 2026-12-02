// src/domain/clinicalCalc.ts

export interface IoEntry {
  id: string;
  type: "intake" | "output";
  label: string;
  ml: number;
  time: string;
}

// 1. Standard Dosage Formula: (Desired Dose / Available Dose) * Volume
export function calculateLiquidDose(
  desiredDose: number,
  availableDose: number,
  volumeMl: number
): number {
  if (availableDose <= 0 || desiredDose < 0 || volumeMl <= 0) return 0;
  return Number(((desiredDose / availableDose) * volumeMl).toFixed(2));
}

// 2. Weight-Based Dosage (converts lbs to kg automatically)
export function calculateWeightDose(
  weightValue: number,
  unit: "lbs" | "kg",
  mgPerKg: number
): { weightKg: number; totalMg: number } {
  const safeWeight = Math.max(0, weightValue);
  const weightKg = unit === "lbs" ? safeWeight / 2.20462 : safeWeight;
  const totalMg = weightKg * Math.max(0, mgPerKg);
  return {
    weightKg: Number(weightKg.toFixed(1)),
    totalMg: Number(totalMg.toFixed(2)),
  };
}

// 3. IV Gravity Drip Rate (gtt/min) & Pump Rate (mL/hr)
export function calculateIvRates(
  totalVolumeMl: number,
  minutes: number,
  dropFactorGttPerMl: number
): { gttPerMin: number; mlPerHour: number } {
  if (totalVolumeMl <= 0 || minutes <= 0) {
    return { gttPerMin: 0, mlPerHour: 0 };
  }
  const gttPerMin = (totalVolumeMl * dropFactorGttPerMl) / minutes;
  const mlPerHour = (totalVolumeMl / minutes) * 60;
  return {
    gttPerMin: Math.round(gttPerMin),
    mlPerHour: Number(mlPerHour.toFixed(1)),
  };
}

// 4. Home Health Intake & Output (I&O) Summary
export function summarizeIo(entries: IoEntry[]): {
  totalIntakeMl: number;
  totalOutputMl: number;
  netBalanceMl: number;
} {
  const totalIntakeMl = entries
    .filter((e) => e.type === "intake")
    .reduce((sum, e) => sum + e.ml, 0);
  const totalOutputMl = entries
    .filter((e) => e.type === "output")
    .reduce((sum, e) => sum + e.ml, 0);

  return {
    totalIntakeMl: Math.round(totalIntakeMl),
    totalOutputMl: Math.round(totalOutputMl),
    netBalanceMl: Math.round(totalIntakeMl - totalOutputMl),
  };
}


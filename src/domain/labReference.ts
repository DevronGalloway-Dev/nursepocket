// src/domain/labReference.ts

export interface LabValue {
  test: string;
  panel: "BMP / Electrolytes" | "CBC" | "Coags & Metabolic";
  normalRange: string;
  criticalAlert: string;
  clinicalNote: string;
}

export interface VitalRange {
  vital: string;
  normalAdult: string;
  homeHealthRedFlag: string;
}

export const LAB_VALUES: LabValue[] = [
  {
    test: "Sodium (Na+)",
    panel: "BMP / Electrolytes",
    normalRange: "135 – 145 mEq/L",
    criticalAlert: "< 120 or > 160 mEq/L",
    clinicalNote: "Watch for confusion, lethargy, or dehydration in homebound seniors.",
  },
  {
    test: "Potassium (K+)",
    panel: "BMP / Electrolytes",
    normalRange: "3.5 – 5.0 mEq/L",
    criticalAlert: "< 2.8 or > 6.2 mEq/L",
    clinicalNote: "High arrhythmia risk; check if patient takes loop diuretics (Lasix) or ACE inhibitors.",
  },
  {
    test: "Chloride (Cl-)",
    panel: "BMP / Electrolytes",
    normalRange: "98 – 107 mEq/L",
    criticalAlert: "< 80 or > 115 mEq/L",
    clinicalNote: "Tracks closely with sodium and fluid/acid-base balance.",
  },
  {
    test: "CO2 / Bicarbonate",
    panel: "BMP / Electrolytes",
    normalRange: "22 – 29 mEq/L",
    criticalAlert: "< 15 or > 40 mEq/L",
    clinicalNote: "Elevated in chronic COPD retainers; low in metabolic acidosis.",
  },
  {
    test: "BUN",
    panel: "BMP / Electrolytes",
    normalRange: "7 – 20 mg/dL",
    criticalAlert: "> 80 mg/dL",
    clinicalNote: "Rises with dehydration, GI bleed, or declining kidney function.",
  },
  {
    test: "Creatinine",
    panel: "BMP / Electrolytes",
    normalRange: "0.6 – 1.2 mg/dL",
    criticalAlert: "> 4.0 mg/dL",
    clinicalNote: "Key indicator of renal clearance; affects renally cleared medications.",
  },
  {
    test: "Glucose (Fasting)",
    panel: "BMP / Electrolytes",
    normalRange: "70 – 99 mg/dL",
    criticalAlert: "< 50 or > 400 mg/dL",
    clinicalNote: "Treat < 70 mg/dL immediately per agency hypoglycemia protocol (Rule of 15).",
  },
  {
    test: "Calcium (Total)",
    panel: "BMP / Electrolytes",
    normalRange: "8.5 – 10.2 mg/dL",
    criticalAlert: "< 6.5 or > 13.0 mg/dL",
    clinicalNote: "Low calcium can cause muscle cramps, tingling, or Chvostek/Trousseau signs.",
  },
  {
    test: "WBC (White Blood Cells)",
    panel: "CBC",
    normalRange: "4.5 – 11.0 x10³/µL",
    criticalAlert: "< 2.0 or > 30.0 x10³/µL",
    clinicalNote: "Elevated in infection/inflammation; low increases neutropenic infection risk.",
  },
  {
    test: "Hemoglobin (Hgb)",
    panel: "CBC",
    normalRange: "M: 13.5–17.5 | F: 12.0–15.5 g/dL",
    criticalAlert: "< 7.0 g/dL",
    clinicalNote: "Low Hgb causes fatigue, pallor, and dyspnea on exertion during home visits.",
  },
  {
    test: "Hematocrit (Hct)",
    panel: "CBC",
    normalRange: "M: 41–50% | F: 36–44%",
    criticalAlert: "< 21% or > 60%",
    clinicalNote: "Roughly 3x Hemoglobin; falsely elevated in severe dehydration.",
  },
  {
    test: "Platelets",
    panel: "CBC",
    normalRange: "150 – 400 x10³/µL",
    criticalAlert: "< 50 or > 1,000 x10³/µL",
    clinicalNote: "Bleeding precautions if < 50k; check for bruising, petechiae, or dark stools.",
  },
  {
    test: "INR (Warfarin / Coumadin)",
    panel: "Coags & Metabolic",
    normalRange: "0.8 – 1.1 (Therapeutic: 2.0 – 3.0)",
    criticalAlert: "> 4.5 (or > 5.0)",
    clinicalNote: "Crucial for home health Coumadin checks; notify provider immediately if supratherapeutic.",
  },
  {
    test: "HbA1c (3-Month Glucose)",
    panel: "Coags & Metabolic",
    normalRange: "< 5.7% (Diabetic target: < 7.0%)",
    criticalAlert: "> 10.0% (Poor control)",
    clinicalNote: "Reflects average blood sugar over past 90 days.",
  },
];

export const VITAL_RANGES: VitalRange[] = [
  {
    vital: "Blood Pressure",
    normalAdult: "90/60 – 120/80 mmHg",
    homeHealthRedFlag: "SBP < 90 or > 180 mmHg; DBP > 110; or orthostatic drop ≥ 20 SBP / ≥ 10 DBP",
  },
  {
    vital: "Heart Rate (Pulse)",
    normalAdult: "60 – 100 bpm",
    homeHealthRedFlag: "< 50 bpm (especially on Beta-Blockers/Digoxin) or > 110 bpm new onset",
  },
  {
    vital: "Respiratory Rate",
    normalAdult: "12 – 20 breaths/min",
    homeHealthRedFlag: "< 10 or > 24 breaths/min, accessory muscle use, or new orthopnea",
  },
  {
    vital: "SpO2 (Oxygen Sat)",
    normalAdult: "95% – 100% (COPD target: 88–92%)",
    homeHealthRedFlag: "< 92% on room air (or > 3% drop below COPD patient's baseline)",
  },
  {
    vital: "Temperature",
    normalAdult: "97.8°F – 99.1°F (36.5–37.3°C)",
    homeHealthRedFlag: "≥ 100.4°F (38.0°C) or < 96.0°F (hypothermia/sepsis sign in elderly)",
  },
];


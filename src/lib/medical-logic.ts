import { MEDICINES, SYMPTOM_RULES } from "../constants";
import { Medicine, ProfileType, SymptomRule } from "../types";

export interface DiagnosisResult extends SymptomRule {
  adjustedScore: number;
  matchedRequired: string[];
  matchedOptional: string[];
  medicineDetails: (Medicine & { key: string; warnings: { type: 'unsafe' | 'caution' | 'allergy'; message: string }[] })[];
}

export function runDiagnosis(
  selectedSymptoms: string[],
  patientProfile: ProfileType,
  knownAllergies: string[] = []
): DiagnosisResult[] {
  const results: DiagnosisResult[] = [];

  for (const rule of SYMPTOM_RULES) {
    const requiredMatched = rule.requiredSymptoms.filter(s =>
      selectedSymptoms.includes(s)
    );
    const optionalMatched = rule.optionalSymptoms.filter(s =>
      selectedSymptoms.includes(s)
    );

    const requiredRatio = requiredMatched.length / rule.requiredSymptoms.length;
    // We need a decent match on required symptoms
    if (requiredRatio < 0.6) continue;

    const optionalBonus = optionalMatched.length * 2;
    const adjustedScore = Math.min(
      99,
      Math.round(rule.matchScore * requiredRatio + optionalBonus)
    );

    const medicineDetails = rule.medicines.map(medKey => {
      const med = MEDICINES[medKey];
      if (!med) return null;

      const warnings: { type: 'unsafe' | 'caution' | 'allergy'; message: string }[] = [];
      
      if (med.unsafeFor.includes(patientProfile)) {
        warnings.push({ type: "unsafe", message: `Not safe for ${patientProfile}` });
      }
      
      if (med.warningFor && med.warningFor[patientProfile]) {
        warnings.push({ type: "caution", message: med.warningFor[patientProfile]! });
      }
      
      if (med.allergyFlags) {
        const lowerAllergies = knownAllergies.map(k => k.toLowerCase().trim());
        const allergyMatches = med.allergyFlags.filter(a =>
          lowerAllergies.some(k => k.includes(a.toLowerCase()))
        );
        if (allergyMatches.length > 0) {
          warnings.push({ type: "allergy", message: `Allergy risk: ${allergyMatches.join(", ")}` });
        }
      }

      return { ...med, key: medKey, warnings };
    }).filter((m): m is Exclude<typeof m, null> => m !== null);

    results.push({
      ...rule,
      adjustedScore,
      matchedRequired: requiredMatched,
      matchedOptional: optionalMatched,
      medicineDetails
    });
  }

  results.sort((a, b) => b.adjustedScore - a.adjustedScore);
  return results.slice(0, 3);
}

export function getRiskLevel(selectedSymptoms: string[], hasAllergies: boolean = false): 'none' | 'low' | 'moderate' | 'high' {
  const highRisk = ["Chest Pain", "Shortness of Breath", "Fainting", "Rapid Heartbeat", "Skin Yellowing"];
  const moderateRisk = ["Fever", "Dizziness", "Rash", "Vomiting", "Eye Redness", "Swollen Glands"];

  const highCount = selectedSymptoms.filter(s => highRisk.includes(s)).length;
  const modCount = selectedSymptoms.filter(s => moderateRisk.includes(s)).length;

  if (highCount >= 1) return "high";
  if (modCount >= 2) return "moderate";
  if (selectedSymptoms.length > 0 || hasAllergies) return "low";
  return "none";
}

export function getRiskPercent(selectedSymptoms: string[], hasAllergies: boolean = false): number {
  const level = getRiskLevel(selectedSymptoms, hasAllergies);
  if (level === "high") return 85;
  if (level === "moderate") return 50;
  if (level === "low") return 20;
  return 0;
}

export type Gender = 'male' | 'female' | 'other';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
export type Objective = 'lose' | 'gain' | 'maintain' | 'recomposition';

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

export function calculateBMR(weight: number, height: number, age: number, gender: Gender): number {
  if (gender === 'female') {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
  // Default to male calculation for 'male' and 'other' (conservative)
  return 10 * weight + 6.25 * height - 5 * age + 5;
}

export function calculateDailyTarget(
  weight: number,
  height: number,
  age: number,
  gender: Gender,
  activityLevel: ActivityLevel,
  objective: Objective
): number {
  const bmr = calculateBMR(weight, height, age, gender);
  const tdee = bmr * ACTIVITY_FACTORS[activityLevel];

  switch (objective) {
    case 'lose':
      return Math.round(tdee - 500);
    case 'gain':
      return Math.round(tdee + 500);
    case 'recomposition':
      return Math.round(tdee);
    case 'maintain':
    default:
      return Math.round(tdee);
  }
}

export function calculateWaterTarget(weight: number): number {
  // Rough estimate: 33ml per kg of body weight
  return Number(((weight * 0.033)).toFixed(1));
}

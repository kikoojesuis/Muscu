/**
 * Module de calcul : fonctions pures, sans base de données, React ni Next.
 * Chaque estimation renvoie un intervalle { value, low, high }.
 * Tests unitaires : npm test (fichiers tests/*.test.ts).
 */
export type { Estimate } from "./estimate.ts";
export { add, exact, halfWidth, scale, subtract, withAbsoluteMargin, withRelativeMargin } from "./estimate.ts";
export { addDays, daysBetween } from "./days.ts";
export type { BodyProfile, Sex } from "./bmr.ts";
export { ageOn, basalMetabolicRate, MIFFLIN_ST_JEOR_MARGIN, mifflinStJeor } from "./bmr.ts";
export { metCalories, netSessionExpenditure, sessionExpenditure, STRENGTH_TRAINING_MET } from "./session.ts";
export type { ActivityLevel } from "./expenditure.ts";
export { ACTIVITY_FACTORS, isActivityLevel, totalExpenditure } from "./expenditure.ts";
export type { DailyExpenditure, EnergyProfile, SessionRecord, WeightPoint } from "./daily.ts";
export { dailyExpenditure, weightOn } from "./daily.ts";
export type { DailyIntake, DeficitSummary, PeriodDeficit } from "./deficit.ts";
export { dayDeficit, periodDeficit, summarizeDeficits } from "./deficit.ts";
export { estimatedFatLoss, KCAL_PER_KG_FAT } from "./fat.ts";
export type { TrendPoint } from "./trend.ts";
export { movingAverage } from "./trend.ts";
export { linearRegression, tQuantile975 } from "./regression.ts";
export type { TargetEta, WeightProjection } from "./projection.ts";
export { MIN_PROJECTION_POINTS, MIN_PROJECTION_SPAN_DAYS, projectWeight, targetEta } from "./projection.ts";
export type { OneRepMax, SetInput } from "./one-rep-max.ts";
export { bestOneRepMax, EPLEY_MAX_REPS, epley, estimateOneRepMax, oneRepMaxMargin } from "./one-rep-max.ts";

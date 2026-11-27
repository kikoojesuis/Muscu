/** Mensurations saisies, avec leurs bornes (identiques aux contraintes SQL). */
export const MEASUREMENT_FIELDS = [
  { name: "waist_cm", label: "Tour de taille", min: 30, max: 250 },
  { name: "chest_cm", label: "Poitrine", min: 40, max: 250 },
  { name: "hips_cm", label: "Hanches", min: 40, max: 250 },
  { name: "arm_cm", label: "Bras", min: 10, max: 100 },
  { name: "thigh_cm", label: "Cuisse", min: 20, max: 150 },
  { name: "neck_cm", label: "Cou", min: 20, max: 80 },
] as const;

export type MeasurementName = (typeof MEASUREMENT_FIELDS)[number]["name"];

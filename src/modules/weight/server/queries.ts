import "server-only";

import { requireUser } from "@/lib/auth";

import type { BodyMeasurement, WeightEntry } from "../types";

export async function getRecentWeights(limit = 10): Promise<WeightEntry[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("weight_entries")
    .select("*")
    .order("measured_on", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Lecture des pesées impossible : ${error.message}`);
  return data;
}

export async function getRecentMeasurements(limit = 10): Promise<BodyMeasurement[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("body_measurements")
    .select("*")
    .order("measured_on", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Lecture des mensurations impossible : ${error.message}`);
  return data;
}

/** Dernière pesée, pour le tableau de bord. */
export async function getLatestWeight(): Promise<WeightEntry | null> {
  const [latest] = await getRecentWeights(1);
  return latest ?? null;
}

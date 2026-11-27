import type { Tables, TablesInsert } from "@/lib/supabase/database.types";

export type WeightEntry = Tables<"weight_entries">;
export type WeightEntryInsert = TablesInsert<"weight_entries">;
export type BodyMeasurement = Tables<"body_measurements">;

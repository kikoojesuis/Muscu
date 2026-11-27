import type { Tables, TablesInsert } from "@/lib/supabase/database.types";

export type FoodEntry = Tables<"food_entries">;
export type FoodEntryInsert = TablesInsert<"food_entries">;

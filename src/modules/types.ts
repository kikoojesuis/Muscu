/** Description d'un module de suivi, déclarée dans son index.ts. */
export type ModuleManifest = {
  /** Identifiant stable, utilisé dans les URL et le registre. */
  id: string;
  /** Libellé affiché dans la navigation. */
  label: string;
  /** Route principale du module. */
  href: `/${string}`;
  /** Tables Supabase dont le module est propriétaire. */
  tables: readonly string[];
};

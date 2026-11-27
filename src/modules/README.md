# Modules

Chaque type de suivi est un module indépendant.

```
src/modules/<nom>/
  index.ts        API publique du module (manifeste + exports) — seul point d'entrée
  types.ts        types dérivés de la base
  components/     composants React du module
  server/         requêtes et Server Actions (client Supabase serveur)
  lib/            calculs purs, testables sans base
```

## Règles

- Hors du module, on importe uniquement `@/modules/<nom>` (vérifié par ESLint).
  À l'intérieur, on utilise des chemins relatifs.
- Un module possède ses tables, déclarées dans `tables` et créées dans
  sa propre migration `supabase/migrations/*_<nom>.sql`, avec la RLS.
- Un module n'accède jamais aux tables d'un autre ; le `dashboard` passe
  par les fonctions exportées des autres modules.
- Pour activer ou désactiver un module : `src/modules/registry.ts`.

| Module      | Tables                                   |
|-------------|------------------------------------------|
| profile     | profiles                                 |
| nutrition   | food_entries                             |
| weight      | weight_entries, body_measurements        |
| training    | exercises, workouts, workout_sets        |
| dashboard   | aucune (agrégation)                      |
| calculations | aucune (fonctions pures, testées : `npm test`) |

Le module `calculations` n'a ni page ni table : il ne figure pas dans le
registre. ESLint lui interdit tout import extérieur (base, React, Next), ce
qui le garde testable avec `node --test`, sans dépendance.

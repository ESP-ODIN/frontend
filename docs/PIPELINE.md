# Pipeline CI/CD

Chaque pull request est vérifiée automatiquement : lint, typage et build de production.

| Où | Fichier | Quand | Ce que ça bloque |
| --- | --- | --- | --- |
| GitHub Actions | `.github/workflows/ci.yml` | chaque pull request, chaque push sur `main` | le merge dans `main` (avec la protection de branche, voir plus bas) |

Le format des messages de commit est vérifié à part par `commitlint.yml`
(convention `type: description`, ex. `feat: ...`, `fix: ...`).

## Workflow GitHub Actions (`ci.yml`)

| Job | Ce qu'il lance |
| --- | --- |
| `lint` | `pnpm lint` (ESLint) puis `pnpm typecheck` (`tsc --noEmit`) |
| `build` | `pnpm build` (build de production Next.js) |

Node 22 et pnpm (version lue dans `packageManager` du `package.json`), avec cache.

## Lancer les contrôles à la main

```sh
pnpm install
pnpm lint
pnpm typecheck
pnpm build
```

## ESLint : règles « React Compiler » en warning

`eslint.config.mjs` passe trois règles de `eslint-plugin-react-hooks` v7 en
**warning** au lieu d'erreur : `react-hooks/set-state-in-effect`, `react-hooks/refs`
et `react-hooks/purity`. Le code existant en contient une vingtaine (un `setState`
appelé directement dans un `useEffect`, une ref lue pendant le render,
`Math.random()`/`Date.now()` dans le render). Elles s'affichent toujours dans
`pnpm lint` mais ne bloquent pas la CI. À corriger petit à petit, puis à repasser en
`"error"`.

La config fixe aussi `settings.react.version` : en mode `"detect"`,
`eslint-plugin-react` 7.x plante sous ESLint 10.

## Build : webpack au lieu de Turbopack

`pnpm build` lance `next build --webpack`. Avec Turbopack (le bundler par défaut de
Next 16), le build de production échoue sur les polices `next/font/google` de
`app/layout.tsx` (`next/font/google queries have exactly one entry`). `next dev`
reste sur Turbopack. On pourra retirer `--webpack` quand une version de Next aura
corrigé le bug.

## Protéger `main`

Un admin du repo crée la règle dans **Settings → Rules → Rulesets → New branch
ruleset** :

- Nom `protect-main`, enforcement **Active**, bypass list vide
- Target : **Include default branch**
- Règles : Restrict deletions, Block force pushes, Require a pull request before
  merging, Require status checks to pass → ajouter `lint`, `build` et `commitlint`

Un check n'apparaît dans la liste qu'après avoir tourné au moins une fois sur le repo.

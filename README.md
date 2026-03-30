# Antigravity Clean Platform

**Antigravity Cleaner** — Plateforme web de nettoyage et contrôle de fichiers produits.

## Présentation

Application Next.js permettant d'importer des fichiers CSV/XLSX de données produits, d'appliquer des règles métier de nettoyage, et d'exporter les résultats corrigés avec un rapport d'anomalies.

### Modules disponibles

| Module | Description |
|---|---|
| **CLEAN size_range** | Dimensions, tailles lettres (XXL→2XL), pointures chaussures, âges, vitesses, pouces, sacs de couchage |
| **CLEAN size_range_us** | Tailles US par catégorie : male / female / mixed / junior |

### Fonctionnalités

- Import CSV et XLSX (drag & drop ou sélection)
- Détection automatique des anomalies
- Auto-correction intelligente quand possible
- Statuts par ligne : `valid` / `corrected` / `invalid`
- Export XLSX : fichier nettoyé + rapport d'erreurs
- Aperçu des résultats avec filtres et pagination
- Détail par ligne (modal)
- Historique de session
- Documentation des règles intégrée
- Architecture extensible pour ajouter de nouveaux modules

---

## Stack technique

- **Frontend** : Next.js 14 (App Router), React 18, TypeScript
- **Styling** : Tailwind CSS, Inter font
- **Icons** : Lucide React
- **Parsing** : xlsx (CSV et XLSX), parser CSV maison
- **Export** : xlsx
- **Tests** : Jest + ts-jest

---

## Installation

### Prérequis

- Node.js >= 18.x
- npm ou yarn ou pnpm

### Étapes

```bash
# 1. Cloner ou copier le projet
cd antigravity-clean-platform

# 2. Installer les dépendances
npm install

# 3. Copier les variables d'environnement
cp .env.example .env.local

# 4. Lancer en développement
npm run dev
```

L'application est disponible sur [http://localhost:3000](http://localhost:3000).

---

## Commandes

```bash
npm run dev        # Serveur de développement (hot reload)
npm run build      # Build de production
npm run start      # Serveur de production
npm run test       # Tests unitaires
npm run test:watch # Tests en mode watch
npm run lint       # Linting ESLint
```

---

## Structure du projet

```
antigravity-clean-platform/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Dashboard / page d'accueil
│   │   ├── layout.tsx                  # Layout global
│   │   ├── globals.css                 # Styles globaux (Tailwind)
│   │   ├── size-range/
│   │   │   └── page.tsx                # Page CLEAN size_range
│   │   ├── size-range-us/
│   │   │   └── page.tsx                # Page CLEAN size_range_us
│   │   └── api/
│   │       └── clean/
│   │           ├── size-range/route.ts      # API POST size_range
│   │           └── size-range-us/route.ts   # API POST size_range_us
│   ├── components/
│   │   ├── layout/
│   │   │   └── Header.tsx              # Navigation principale
│   │   ├── clean/
│   │   │   ├── CleanPageLayout.tsx     # Layout commun aux pages clean
│   │   │   ├── FileUploadZone.tsx      # Zone drag & drop
│   │   │   ├── ResultsTable.tsx        # Tableau filtrable + pagination
│   │   │   ├── StatsCards.tsx          # Compteurs total/valid/corrected/invalid
│   │   │   ├── RowDetailModal.tsx      # Modal de détail d'une ligne
│   │   │   ├── RulesPanel.tsx          # Documentation des règles
│   │   │   └── SessionHistory.tsx      # Historique de la session
│   │   └── ui/
│   │       └── Badge.tsx               # Badges de statut
│   ├── lib/
│   │   ├── parsers/
│   │   │   └── fileParser.ts           # Parsing CSV et XLSX
│   │   ├── cleaners/
│   │   │   ├── sizeRangeCleaner.ts     # Moteur de clean size_range
│   │   │   └── sizeRangeUsCleaner.ts   # Moteur de clean size_range_us
│   │   └── exporters/
│   │       └── xlsxExporter.ts         # Génération des fichiers XLSX
│   └── types/
│       └── index.ts                    # Types TypeScript
├── __tests__/
│   ├── sizeRangeCleaner.test.ts        # Tests unitaires size_range
│   └── sizeRangeUsCleaner.test.ts     # Tests unitaires size_range_us
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
├── postcss.config.js
├── jest.config.js
└── README.md
```

---

## Format de fichier attendu

Le fichier doit être un CSV ou XLSX avec les colonnes suivantes (toutes optionnelles — le système reste fonctionnel si certaines sont absentes) :

| Colonne | Usage |
|---|---|
| `message` | **Principale** — contient la valeur à extraire |
| `sub_name` | Détection de catégorie (genre, segment) |
| `attribute_code` | Export rapport erreurs |
| `family` | Détection sac de couchage |
| `family_name` | Détection sac de couchage |
| `sub_family` | Contexte |
| `sub_family_name` | Contexte |
| `category` | Contexte |
| `category_name` | Contexte |
| `username` | Export rapport erreurs |
| `created_at` | Export rapport erreurs |
| `sub_id` | Export rapport erreurs |

---

## Règles métier — size_range_us

### Extraction
Le système extrait la valeur depuis `message` avec le pattern :
```
Added <valeur> to size_range_us
```

### Détection catégorie (depuis `sub_name`)
| Mots-clés | Catégorie |
|---|---|
| junior, enfant, baby, bébé | `junior` |
| femme, female | `female` |
| homme, male | `male` |
| mixte, mixed | `mixed` |
| autre | `unknown` → erreur |

### Formats par catégorie
| Catégorie | Format attendu | Exemple |
|---|---|---|
| male | Nombre seul | `7`, `10.5` |
| female | Nombre + W avec espace | `13 W`, `15/15.5 W` |
| mixed | Format exact | `8 M / 7 W` |
| junior | Nombre + K avec espace | `6 K` |

### Auto-corrections
| Avant | Après | Règle |
|---|---|---|
| `13W` | `13 W` | add_space_before_W |
| `W 13` | `13 W` | w_moved_to_end |
| `8M/7W` | `8 M / 7 W` | normalize_mixed_format |
| `6K` | `6 K` | add_space_before_K |
| `10,5` | `10.5` | comma_to_dot |
| `5 C` | invalide | C interdit pour junior |

---

## Règles métier — size_range

### Extraction
```
Added '<valeur>' to size_range
```

### Règles appliquées
| Règle | Avant | Après |
|---|---|---|
| Dimensions | `15 x 20 cm` | `15x20 cm` |
| Tailles lettres | `XXL` | `2XL` |
| Tailles lettres | `XXXL` | `3XL` |
| Âges | `2ans` | `2 ans` |
| Pointures chaussures | hors plage | erreur détectée |
| Vitesses | `12vitesses` | `12 vitesses` |
| Pouces | `12 pouces` | `12"` |
| Sacs de couchage | `regular` | `Regular` |
| Séparateur | `S-M` | `S/M` |

### Bornes pointures chaussures
| Genre | Segment | Min | Max |
|---|---|---|---|
| homme | baby | 17 | 27 |
| homme | junior | 27 | 38 2/3 |
| homme | adulte | 39 | — |
| femme/mixte | baby | 17 | 27 |
| femme/mixte | junior | 27 | 34 2/3 |
| femme/mixte | adulte | 35 | — |

---

## Déploiement sur Vercel

```bash
# 1. Pusher sur GitHub/GitLab
git init && git add . && git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push origin main

# 2. Importer sur Vercel
# → vercel.com → New Project → Import Git Repository
# → Framework preset: Next.js
# → Deploy
```

Variables d'environnement optionnelles sur Vercel :
- `NEXT_PUBLIC_MAX_FILE_SIZE` (défaut : 10485760)

---

## Ajouter un nouveau module de clean

L'architecture est pensée pour être extensible. Pour ajouter un module **CLEAN color** par exemple :

1. **Créer le moteur** : `src/lib/cleaners/colorCleaner.ts`
   - Exporter `cleanColor(rows: RawRow[]): ColorResult[]`
   - Définir les règles métier

2. **Créer l'API route** : `src/app/api/clean/color/route.ts`
   - Copier la structure de `size-range/route.ts`

3. **Créer la page** : `src/app/color/page.tsx`
   - Utiliser `<CleanPageLayout type="color" ... />`

4. **Étendre les types** : `src/types/index.ts`
   - Ajouter le nouveau `CleanType` et les interfaces résultats

5. **Ajouter les règles dans `RulesPanel.tsx`**

6. **Ajouter la carte dans `src/app/page.tsx`**

---

## Tests

```bash
npm run test

# Résultat attendu :
# PASS __tests__/sizeRangeUsCleaner.test.ts (X tests)
# PASS __tests__/sizeRangeCleaner.test.ts (X tests)
```

---

## Licence

Projet interne Antigravity. Tous droits réservés.

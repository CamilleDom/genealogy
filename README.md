# Cahier des Charges Complet — Application Généalogique

> **OBJECTIF** : Ce document est une spécification complète destinée à être transmise à un LLM (Claude, GPT, etc.) pour générer une application de généalogie personnelle, étape par étape, de manière professionnelle.

---

## 📋 TABLE DES MATIÈRES

1. [Contexte & Vision](#1-contexte--vision)
2. [Stack Technique](#2-stack-technique)
3. [Modèle de Données](#3-modèle-de-données)
4. [Architecture du Projet](#4-architecture-du-projet)
5. [Fonctionnalités Détaillées](#5-fonctionnalités-détaillées)
6. [Plan de Développement](#6-plan-de-développement)
7. [Spécifications UI/UX](#7-spécifications-uiux)
8. [Prompts pour le LLM](#8-prompts-pour-le-llm)

---

## 1. CONTEXTE & VISION

### 1.1 Problème à résoudre
Les logiciels de généalogie existants (Gramps, Geneweb, Ancestry) sont soit :
- Payants
- Avec une interface datée
- Incapables de gérer les cas complexes (divorces, remariages, demi-frères)
- Non personnalisables

### 1.2 Solution
Créer une application web moderne permettant de :
- Stocker des données généalogiques dans une base de données relationnelle
- Visualiser l'arbre de manière interactive (zoom, pan, navigation)
- Éditer les données en temps réel
- Exporter en GEDCOM (standard généalogique)

### 1.3 Utilisateur cible
Usage personnel, mono-utilisateur (pas de gestion multi-comptes au début).

### 1.4 Contraintes
- **Budget : 0€** (hébergement gratuit, outils open-source)
- **Déploiement local possible** (pas de dépendance cloud obligatoire)
- **Code maintenable** (TypeScript, architecture claire)

---

## 2. STACK TECHNIQUE

### 2.1 Stack Principale (Recommandée)

| Couche | Technologie | Justification |
|--------|-------------|---------------|
| **Framework** | Next.js 14+ (App Router) | Full-stack, SSR, API Routes intégrées |
| **Langage** | TypeScript | Typage fort, maintenabilité |
| **UI** | Tailwind CSS + shadcn/ui | Composants modernes, accessibles |
| **Base de données** | SQLite + Prisma ORM | Local, fichier unique, pas de serveur |
| **Visualisation arbre** | React Flow | Graphes interactifs, gratuit, React natif |
| **Visualisation carte** | Leaflet + React-Leaflet | Cartes OpenStreetMap gratuites |
| **État global** | Zustand | Simple, léger, TypeScript natif |
| **Formulaires** | React Hook Form + Zod | Validation robuste |
| **Hébergement** | Vercel (gratuit) ou local | Déploiement automatique |

### 2.2 Stack Alternative (100% Local)

Si l'utilisateur veut tout en local sans cloud :
- **Electron + Next.js** : Application desktop
- **SQLite** : Base de données fichier
- **Pas de Vercel** : `npm run build && npm run start`

### 2.3 Versions Minimales

```json
{
  "node": ">=18.0.0",
  "next": "^14.0.0",
  "react": "^18.0.0",
  "typescript": "^5.0.0",
  "prisma": "^5.0.0",
  "@xyflow/react": "^12.0.0",
  "tailwindcss": "^3.4.0"
}
```

---

## 3. MODÈLE DE DONNÉES

### 3.1 Principe Fondamental

> **RÈGLE CRITIQUE** : Ne jamais lier un enfant directement à un père/mère.
> Toujours passer par une entité "Famille" (union entre deux personnes).

Cela permet de gérer :
- Les remariages
- Les enfants de plusieurs unions
- Les familles monoparentales
- Les parents inconnus

### 3.2 Schéma Prisma Complet

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./genealogy.db"
}

// ============================================
// TABLE PRINCIPALE : PERSONNES
// ============================================
model Person {
  id          String   @id @default(cuid())
  
  // Identité
  firstName   String
  lastName    String
  birthName   String?  // Nom de naissance (si différent après mariage)
  gender      Gender
  
  // Dates (format ISO : YYYY-MM-DD, ou partiel : YYYY-MM ou YYYY)
  birthDate   String?
  birthPlace  String?
  deathDate   String?
  deathPlace  String?
  
  // Informations complémentaires
  profession  String?
  notes       String?  // Texte libre, anecdotes
  photoUrl    String?  // Chemin vers photo
  
  // Métadonnées
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  // Relations
  familiesAsHusband Family[] @relation("Husband")
  familiesAsWife    Family[] @relation("Wife")
  childInFamilies   FamilyChild[]
  events            Event[]
}

enum Gender {
  MALE
  FEMALE
  UNKNOWN
}

// ============================================
// TABLE : FAMILLES (UNIONS)
// ============================================
model Family {
  id            String   @id @default(cuid())
  
  // Les deux partenaires (nullable pour parent inconnu)
  husbandId     String?
  husband       Person?  @relation("Husband", fields: [husbandId], references: [id], onDelete: SetNull)
  
  wifeId        String?
  wife          Person?  @relation("Wife", fields: [wifeId], references: [id], onDelete: SetNull)
  
  // Dates de l'union
  marriageDate  String?
  marriagePlace String?
  divorceDate   String?
  
  // Type d'union
  unionType     UnionType @default(MARRIAGE)
  
  // Métadonnées
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  // Enfants de cette union
  children      FamilyChild[]
}

enum UnionType {
  MARRIAGE      // Mariage officiel
  PARTNERSHIP   // Union libre / PACS
  UNKNOWN       // Relation non définie
}

// ============================================
// TABLE DE LIAISON : ENFANTS D'UNE FAMILLE
// ============================================
model FamilyChild {
  id          String   @id @default(cuid())
  
  familyId    String
  family      Family   @relation(fields: [familyId], references: [id], onDelete: Cascade)
  
  personId    String
  person      Person   @relation(fields: [personId], references: [id], onDelete: Cascade)
  
  // Ordre de naissance (1 = aîné)
  birthOrder  Int      @default(0)
  
  // Type de lien (pour adoptions, etc.)
  childType   ChildType @default(BIOLOGICAL)
  
  @@unique([familyId, personId])
}

enum ChildType {
  BIOLOGICAL
  ADOPTED
  FOSTER
  UNKNOWN
}

// ============================================
// TABLE : ÉVÉNEMENTS DE VIE
// ============================================
model Event {
  id          String    @id @default(cuid())
  
  personId    String
  person      Person    @relation(fields: [personId], references: [id], onDelete: Cascade)
  
  type        EventType
  date        String?
  place       String?
  description String?
  
  createdAt   DateTime  @default(now())
}

enum EventType {
  BIRTH
  DEATH
  BAPTISM
  BURIAL
  MARRIAGE
  DIVORCE
  CENSUS
  IMMIGRATION
  EMIGRATION
  MILITARY
  EDUCATION
  OCCUPATION
  RESIDENCE
  OTHER
}

// ============================================
// TABLE : SOURCES / DOCUMENTS
// ============================================
model Source {
  id          String   @id @default(cuid())
  
  title       String   // "Acte de naissance - Marie Dupont"
  type        String?  // "Acte d'état civil", "Photo", "Recensement"
  date        String?
  repository  String?  // "Archives départementales du Nord"
  url         String?  // Lien vers le document en ligne
  filePath    String?  // Chemin local vers le fichier
  notes       String?
  
  createdAt   DateTime @default(now())
}
```

### 3.3 Diagramme Relationnel

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   Person    │       │   Family    │       │    Event    │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id          │◄──┐   │ id          │       │ id          │
│ firstName   │   │   │ husbandId ──┼───────┤ personId    │
│ lastName    │   │   │ wifeId    ──┼───┐   │ type        │
│ gender      │   │   │ marriageDate│   │   │ date        │
│ birthDate   │   │   │ unionType   │   │   │ place       │
│ deathDate   │   │   └─────────────┘   │   └─────────────┘
│ profession  │   │          │          │
└─────────────┘   │          │          │
       ▲          │          ▼          │
       │          │   ┌─────────────┐   │
       │          │   │ FamilyChild │   │
       │          │   ├─────────────┤   │
       │          └───┤ familyId    │   │
       └──────────────┤ personId    │◄──┘
                      │ birthOrder  │
                      │ childType   │
                      └─────────────┘
```

---

## 4. ARCHITECTURE DU PROJET

### 4.1 Structure des Dossiers

```
genealogy-app/
├── prisma/
│   ├── schema.prisma          # Modèle de données
│   ├── seed.ts                # Données de test
│   └── genealogy.db           # Base SQLite (généré)
│
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── layout.tsx         # Layout principal
│   │   ├── page.tsx           # Page d'accueil (dashboard)
│   │   ├── tree/
│   │   │   └── page.tsx       # Vue arbre généalogique
│   │   ├── people/
│   │   │   ├── page.tsx       # Liste des personnes
│   │   │   └── [id]/
│   │   │       └── page.tsx   # Fiche personne
│   │   ├── families/
│   │   │   └── page.tsx       # Liste des familles
│   │   ├── map/
│   │   │   └── page.tsx       # Vue carte
│   │   ├── timeline/
│   │   │   └── page.tsx       # Vue frise chronologique
│   │   ├── import/
│   │   │   └── page.tsx       # Import GEDCOM/CSV
│   │   └── api/               # API Routes
│   │       ├── people/
│   │       │   ├── route.ts           # GET all, POST create
│   │       │   └── [id]/
│   │       │       └── route.ts       # GET one, PUT, DELETE
│   │       ├── families/
│   │       │   └── route.ts
│   │       ├── tree/
│   │       │   └── route.ts           # Données formatées pour l'arbre
│   │       └── export/
│   │           └── gedcom/
│   │               └── route.ts       # Export GEDCOM
│   │
│   ├── components/
│   │   ├── ui/                # Composants shadcn/ui
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   └── ...
│   │   ├── layout/
│   │   │   ├── header.tsx
│   │   │   ├── sidebar.tsx
│   │   │   └── footer.tsx
│   │   ├── tree/
│   │   │   ├── FamilyTree.tsx         # Composant React Flow principal
│   │   │   ├── PersonNode.tsx         # Nœud personne
│   │   │   ├── FamilyNode.tsx         # Nœud famille (mariage)
│   │   │   └── CustomEdge.tsx         # Lignes personnalisées
│   │   ├── person/
│   │   │   ├── PersonCard.tsx         # Carte résumé
│   │   │   ├── PersonForm.tsx         # Formulaire création/édition
│   │   │   └── PersonDetails.tsx      # Vue détaillée
│   │   ├── family/
│   │   │   ├── FamilyCard.tsx
│   │   │   └── FamilyForm.tsx
│   │   └── map/
│   │       └── GenealogyMap.tsx
│   │
│   ├── lib/
│   │   ├── prisma.ts          # Client Prisma singleton
│   │   ├── utils.ts           # Fonctions utilitaires
│   │   ├── tree-utils.ts      # Calculs pour l'arbre (positions, etc.)
│   │   ├── date-utils.ts      # Parsing dates partielles
│   │   ├── gedcom-parser.ts   # Import GEDCOM
│   │   ├── gedcom-export.ts   # Export GEDCOM
│   │   └── relationship.ts    # Calcul des liens de parenté
│   │
│   ├── hooks/
│   │   ├── usePeople.ts       # Hook pour les personnes
│   │   ├── useFamilies.ts     # Hook pour les familles
│   │   └── useTree.ts         # Hook pour l'arbre
│   │
│   ├── stores/
│   │   └── app-store.ts       # État global Zustand
│   │
│   └── types/
│       └── index.ts           # Types TypeScript
│
├── public/
│   └── photos/                # Photos des personnes
│
├── scripts/
│   ├── import-csv.ts          # Script import depuis CSV
│   └── import-google-sheet.ts # Script import depuis Google Sheet
│
├── .env.local                 # Variables d'environnement
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

### 4.2 Client Prisma Singleton

```typescript
// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query'] : [],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

---

## 5. FONCTIONNALITÉS DÉTAILLÉES

### 5.1 Vue Arbre Généalogique (PRIORITÉ 1)

**Description** : Affichage interactif de l'arbre avec possibilité de naviguer.

**Comportements** :
- Centrage sur une personne "racine" (sélectionnable)
- Affichage des ancêtres (vers le haut) et descendants (vers le bas)
- Zoom avec molette souris
- Pan avec clic-glissé
- Clic sur une personne → affiche ses détails dans un panneau latéral
- Double-clic → recentre l'arbre sur cette personne

**Algorithme de positionnement** :
```
Génération -2 (arrière-grands-parents) : y = -300
Génération -1 (grands-parents)         : y = -150
Génération 0  (personne racine)        : y = 0
Génération +1 (enfants)                : y = 150
Génération +2 (petits-enfants)         : y = 300

Position X : calculée pour éviter les chevauchements
Largeur nœud : 180px, espacement : 40px
```

**Types de nœuds React Flow** :
1. `PersonNode` : Rectangle avec nom, dates, photo miniature
2. `FamilyNode` : Petit losange représentant le mariage (invisible ou discret)

### 5.2 Liste des Personnes (PRIORITÉ 1)

**Description** : Table avec recherche, tri, filtres.

**Colonnes** :
- Photo (miniature)
- Nom complet
- Naissance (date + lieu)
- Décès (date + lieu)
- Profession
- Actions (voir, modifier, supprimer)

**Filtres** :
- Recherche texte (nom, prénom)
- Filtre par siècle de naissance
- Filtre par lieu
- Filtre "vivants" / "décédés" / "tous"

### 5.3 Fiche Personne (PRIORITÉ 1)

**Sections** :
1. **En-tête** : Photo, nom complet, dates résumées
2. **Informations personnelles** : Toutes les dates et lieux
3. **Famille d'origine** : Père, mère, frères et sœurs
4. **Unions** : Liste des mariages/unions avec enfants de chaque union
5. **Événements** : Timeline verticale des événements de vie
6. **Sources** : Documents associés
7. **Notes** : Texte libre

### 5.4 Vue Carte (PRIORITÉ 2)

**Description** : Carte OpenStreetMap avec marqueurs.

**Marqueurs** :
- 🟢 Naissances
- 🔴 Décès
- 💒 Mariages

**Interactions** :
- Clic sur marqueur → popup avec nom et date
- Filtre par type d'événement
- Filtre par période

### 5.5 Vue Timeline (PRIORITÉ 2)

**Description** : Frise chronologique horizontale.

**Affichage** :
- Axe X = temps (années)
- Chaque personne = une ligne horizontale de naissance à décès
- Événements = points sur la ligne

### 5.6 Import/Export (PRIORITÉ 2)

**Import** :
- Fichier CSV (mapping des colonnes)
- Fichier GEDCOM (standard généalogique)
- Google Sheets (via URL publique ou API)

**Export** :
- GEDCOM
- PDF (arbre sur une page)
- JSON (backup)

### 5.7 Calcul de Parenté (PRIORITÉ 3)

**Fonction** : Sélectionner deux personnes → afficher leur lien.

**Exemples de résultats** :
- "Jean est le père de Marie"
- "Pierre est le cousin germain de Paul"
- "Sophie est la belle-sœur de Marc"

---

## 6. PLAN DE DÉVELOPPEMENT

### Phase 1 : Fondations (Semaine 1)

```
Étape 1.1 : Initialisation du projet
├── Créer projet Next.js avec TypeScript
├── Configurer Tailwind CSS
├── Installer et configurer Prisma avec SQLite
├── Installer shadcn/ui
└── Créer le schéma Prisma complet

Étape 1.2 : API CRUD basique
├── Route API : GET/POST /api/people
├── Route API : GET/PUT/DELETE /api/people/[id]
├── Route API : GET/POST /api/families
└── Tests avec données mockées

Étape 1.3 : Pages de base
├── Layout avec sidebar navigation
├── Page liste des personnes (table)
├── Page création personne (formulaire)
└── Page détail personne
```

### Phase 2 : L'Arbre (Semaine 2)

```
Étape 2.1 : Intégration React Flow
├── Installer @xyflow/react
├── Créer composant FamilyTree basique
├── Créer composant PersonNode
└── Afficher quelques nœuds statiques

Étape 2.2 : Données dynamiques
├── API route /api/tree?rootId=xxx
├── Algorithme de calcul des positions
├── Récupérer ancêtres (récursif)
├── Récupérer descendants (récursif)
└── Connecter les nœuds avec des edges

Étape 2.3 : Interactions
├── Clic sur nœud → panneau détails
├── Double-clic → recentrer
├── Contrôles zoom/pan
└── Minimap
```

### Phase 3 : Perfectionnement (Semaine 3)

```
Étape 3.1 : Import de données
├── Parser CSV vers JSON
├── Mapping des colonnes
├── Import en base
└── Gestion des doublons

Étape 3.2 : Améliorations UI
├── Thème sombre/clair
├── Responsive design
├── Photos des personnes
└── Recherche globale

Étape 3.3 : Fonctionnalités avancées
├── Vue carte avec Leaflet
├── Export GEDCOM
└── Calcul de parenté
```

---

## 7. SPÉCIFICATIONS UI/UX

### 7.1 Palette de Couleurs

```css
:root {
  /* Mode clair */
  --background: #fafafa;
  --foreground: #1a1a1a;
  --card: #ffffff;
  --card-border: #e5e5e5;
  --primary: #2563eb;      /* Bleu pour actions */
  --primary-hover: #1d4ed8;
  --secondary: #f3f4f6;
  --accent: #8b5cf6;       /* Violet pour highlights */
  --muted: #6b7280;
  --success: #22c55e;
  --warning: #f59e0b;
  --danger: #ef4444;
  
  /* Couleurs généalogiques */
  --male: #3b82f6;         /* Bleu pour hommes */
  --female: #ec4899;       /* Rose pour femmes */
  --unknown: #9ca3af;      /* Gris pour inconnu */
  --marriage: #f59e0b;     /* Or pour mariages */
}
```

### 7.2 Composant PersonNode (Arbre)

```
┌─────────────────────────────────┐
│  ┌─────┐                        │
│  │PHOTO│  Jean DUPONT           │
│  │     │  1845 - 1920           │
│  └─────┘  Menuisier             │
│           📍 Lyon               │
└─────────────────────────────────┘
   │
   ▼ (edge vers enfants/famille)
```

**Dimensions** : 200px × 80px
**Bordure gauche** : 4px couleur selon genre

### 7.3 Navigation

```
┌──────────────────────────────────────────────────┐
│ 🌳 GénéaloTree                    [Recherche...] │
├─────────────┬────────────────────────────────────┤
│             │                                    │
│ 📊 Dashboard│                                    │
│ 🌳 Arbre    │        CONTENU PRINCIPAL           │
│ 👥 Personnes│                                    │
│ 💑 Familles │                                    │
│ 🗺️ Carte    │                                    │
│ 📅 Timeline │                                    │
│ ⬆️ Import   │                                    │
│ ⬇️ Export   │                                    │
│             │                                    │
│ ─────────── │                                    │
│ ⚙️ Paramètres                                    │
│             │                                    │
└─────────────┴────────────────────────────────────┘
```

---

## 8. PROMPTS POUR LE LLM

### 8.1 Comment utiliser ce document

Transmets ce document complet au LLM, puis utilise les prompts suivants dans l'ordre :

---

### PROMPT 1 : Initialisation du projet

```
En te basant sur le cahier des charges fourni, initialise le projet :

1. Donne-moi les commandes pour créer le projet Next.js 14 avec TypeScript
2. Liste toutes les dépendances à installer (npm install)
3. Génère le fichier prisma/schema.prisma complet
4. Génère le fichier src/lib/prisma.ts
5. Génère le fichier tailwind.config.ts configuré
6. Génère les composants shadcn/ui nécessaires (commandes d'installation)

Fournis tous les fichiers complets, prêts à copier-coller.
```

---

### PROMPT 2 : API Routes CRUD

```
Crée les API routes Next.js pour le CRUD complet :

1. src/app/api/people/route.ts (GET all, POST create)
2. src/app/api/people/[id]/route.ts (GET one, PUT update, DELETE)
3. src/app/api/families/route.ts (GET all, POST create)
4. src/app/api/families/[id]/route.ts (GET one, PUT update, DELETE)

Inclus :
- Validation des données avec Zod
- Gestion des erreurs propre
- Types TypeScript stricts
- Inclusion des relations Prisma (include)
```

---

### PROMPT 3 : Types TypeScript

```
Génère le fichier src/types/index.ts avec tous les types nécessaires :

1. Types dérivés de Prisma (Person, Family, Event, etc.)
2. Types pour les formulaires (CreatePersonInput, UpdatePersonInput)
3. Types pour l'arbre (TreeNode, TreeEdge, TreeData)
4. Types pour les API responses (ApiResponse<T>, PaginatedResponse<T>)
```

---

### PROMPT 4 : Layout et Navigation

```
Crée la structure de navigation :

1. src/app/layout.tsx - Layout principal avec sidebar
2. src/components/layout/Sidebar.tsx - Menu de navigation
3. src/components/layout/Header.tsx - Barre supérieure avec recherche
4. src/app/page.tsx - Dashboard avec statistiques

Design moderne avec Tailwind, responsive (sidebar cachée sur mobile).
```

---

### PROMPT 5 : Page Liste des Personnes

```
Crée la page de liste des personnes :

1. src/app/people/page.tsx - Page principale
2. src/components/person/PersonTable.tsx - Table avec DataTable shadcn
3. src/components/person/PersonFilters.tsx - Filtres et recherche
4. src/hooks/usePeople.ts - Hook pour fetch les données

Fonctionnalités :
- Recherche par nom
- Tri par colonnes
- Pagination
- Bouton "Ajouter une personne"
```

---

### PROMPT 6 : Formulaire Personne

```
Crée le formulaire de création/édition de personne :

1. src/components/person/PersonForm.tsx
2. Utilise React Hook Form + Zod
3. Tous les champs du schéma Prisma
4. Sélecteur de date flexible (YYYY, YYYY-MM, ou YYYY-MM-DD)
5. Upload de photo (stockage local dans /public/photos)
6. Mode création et mode édition

Intègre dans un Dialog shadcn/ui.
```

---

### PROMPT 7 : Arbre Généalogique (Cœur du projet)

```
Crée la vue arbre généalogique avec React Flow :

1. src/app/tree/page.tsx - Page de l'arbre
2. src/components/tree/FamilyTree.tsx - Composant principal
3. src/components/tree/PersonNode.tsx - Nœud custom pour les personnes
4. src/components/tree/FamilyNode.tsx - Nœud pour les mariages
5. src/lib/tree-utils.ts - Fonctions de calcul des positions
6. src/app/api/tree/route.ts - API qui retourne les données formatées

L'API doit :
- Accepter un paramètre rootId (personne centrale)
- Accepter un paramètre generations (nombre de générations à afficher)
- Retourner les nœuds et edges au format React Flow

L'algorithme doit :
- Placer la personne racine au centre
- Remonter les ancêtres (récursivement) vers le haut
- Descendre les descendants vers le bas
- Espacer horizontalement pour éviter les chevauchements
```

---

### PROMPT 8 : Interactions de l'Arbre

```
Ajoute les interactions à l'arbre :

1. Clic sur un nœud → affiche un panneau latéral avec les détails
2. Double-clic → recentre l'arbre sur cette personne
3. Boutons de zoom (+/-) et recadrage
4. Minimap dans le coin
5. Sélecteur de "personne racine" dans un dropdown
6. Slider pour le nombre de générations à afficher

Crée :
- src/components/tree/TreeControls.tsx
- src/components/tree/PersonSidePanel.tsx
- src/stores/tree-store.ts (Zustand pour l'état de l'arbre)
```

---

### PROMPT 9 : Import CSV/Google Sheets

```
Crée la fonctionnalité d'import :

1. src/app/import/page.tsx - Page d'import
2. src/components/import/CsvImporter.tsx - Upload et mapping CSV
3. src/components/import/ColumnMapper.tsx - Interface de mapping des colonnes
4. src/lib/csv-parser.ts - Parsing du CSV
5. src/app/api/import/route.ts - API d'import en masse

Le mapping doit permettre d'associer :
- Chaque colonne du CSV → un champ de Person
- Gérer les colonnes "père" et "mère" (créer les Family automatiquement)
- Prévisualisation avant import
- Rapport d'import (succès, erreurs)
```

---

### PROMPT 10 : Finalisation et Polish

```
Finalise l'application :

1. Ajoute un thème sombre (next-themes)
2. Crée une page 404 personnalisée
3. Ajoute des loading states (skeletons)
4. Ajoute des toasts de confirmation (sonner)
5. Faire les pages maps et timeline
6. Ajouter des evenement/periode marquant à la timeline pour visualuser les différentes periodes 
7. Ajouter la possibiliter d'exporter toutes les données
8. Ajouter place de marriage comme paramètre
9. Génère un README.md complet avec instructions d'installation

Assure-toi que tout compile sans erreur TypeScript.
```

---

## 📎 ANNEXES

### A. Données de Test (Seed)

```typescript
// prisma/seed.ts
const people = [
  {
    firstName: "Jean",
    lastName: "MARTIN",
    gender: "MALE",
    birthDate: "1920-03-15",
    birthPlace: "Lyon, Rhône",
    deathDate: "1995-11-02",
    deathPlace: "Lyon, Rhône",
    profession: "Menuisier"
  },
  {
    firstName: "Marie",
    lastName: "DUBOIS",
    gender: "FEMALE",
    birthDate: "1925-07-22",
    birthPlace: "Villeurbanne, Rhône",
    deathDate: "2010-04-18",
    profession: "Couturière"
  },
  // ... Jean et Marie se marient et ont Pierre
  {
    firstName: "Pierre",
    lastName: "MARTIN",
    gender: "MALE",
    birthDate: "1950-01-10",
    birthPlace: "Lyon, Rhône",
    profession: "Ingénieur"
  },
  // etc.
]
```

### B. Format GEDCOM (pour export)

```gedcom
0 HEAD
1 SOUR GenealoTree
1 GEDC
2 VERS 5.5.1
2 FORM LINEAGE-LINKED
1 CHAR UTF-8
0 @I1@ INDI
1 NAME Jean /MARTIN/
1 SEX M
1 BIRT
2 DATE 15 MAR 1920
2 PLAC Lyon, Rhône
1 DEAT
2 DATE 02 NOV 1995
2 PLAC Lyon, Rhône
1 FAMC @F1@
0 @F1@ FAM
1 HUSB @I1@
1 WIFE @I2@
1 MARR
2 DATE 12 JUN 1948
1 CHIL @I3@
0 TRLR
```

---

## ✅ CHECKLIST FINALE

Avant de considérer le projet terminé :

- [ ] `npm run build` passe sans erreur
- [ ] Toutes les pages sont accessibles
- [ ] CRUD complet fonctionne (créer, lire, modifier, supprimer)
- [ ] L'arbre s'affiche correctement avec au moins 3 générations
- [ ] Navigation dans l'arbre fluide
- [ ] Import CSV fonctionne
- [ ] Responsive sur mobile (au moins la liste des personnes)
- [ ] Pas de console.error en production
- [ ] README avec instructions claires

---

**FIN DU CAHIER DES CHARGES**

*Version 1.0 — Prêt pour développement*
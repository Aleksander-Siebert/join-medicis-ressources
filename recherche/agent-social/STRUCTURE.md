# Agent social : structure validée

Validée par Aleksander le 2 décembre 2026, en version simple (6 éléments
visibles), pour qu'un utilisateur de Join Médicis l'installe sans rien
configurer à la main. Choix gardés de la première version : un fichier par
semaine, Skills en copies figées, relecteur séparé, un seul message de
validation pour tout le lot. Elle change seulement avec son accord.

```
agent-social/                  dépôt privé de l'utilisateur, copié du modèle
├── README.md                  installer en 10 minutes + les 2 textes à coller (configurer, lancer)
├── CLAUDE.md                  la méthode de la semaine
├── moi.md                     piliers, cible, rythme, sources de veille, histoires et chiffres, canaux Buffer
├── voix.md                    la voix, créée par /tone-of-voice à la 1re séance
├── memoire.md                 règles validées, idées en réserve, journal de ce qui est parti
├── semaines/
│   └── AAAA-Sxx.md            veille, 10 + 10 idées, lot avec l'état de chaque post, bilan
└── .claude/                   caché, livré prêt, rien à toucher
    ├── skills/                last30days (MIT), tone-of-voice, linkedin-*, x-post, social-buffer
    │   └── VERSIONS.md        version et date de copie de chaque Skill
    └── agents/relecteur.md    sous-agent qui juge chaque brouillon à froid
```

## Ce qui a été fusionné

| Avant | Maintenant | Pourquoi ça ne perd rien |
|---|---|---|
| `AGENTS.md` + `CLAUDE.md` + `references/` (8 fichiers) | `CLAUDE.md` | les détails vivent déjà dans les Skills ; AGENTS.md reviendra avec la compatibilité multi-IA |
| `CONFIGURE-MOI.md` + `LANCER.md` | `README.md` | deux textes à coller, une page |
| `config.json` + `contexte/` (strategie, reserve, sources) | `moi.md` | un fichier lisible, rempli à la 1re séance |
| `semaines/…/` (5 fichiers) | `semaines/AAAA-Sxx.md` | une semaine = une page ; l'identifiant Buffer de chaque post y figure (anti-doublon) |
| `memoire/` (5 éléments) | `memoire.md` | les textes publiés se relisent dans Buffer, pas besoin de les stocker |
| `scripts/` | dans les Skills | heure de Paris → UTC et anti-doublon dans `social-buffer` ; bilan par le connecteur Buffer |
| `local/` | plus tard | v1 : tâche planifiée sur claude.ai/code |

## Installation (utilisateur de Join Médicis)

1. « Use this template » → dépôt privé.
2. claude.ai/code, choisir le dépôt.
3. Connecter Buffer (connecteurs de claude.ai).
4. Coller le texte « Configurer » du README : l'agent remplit `moi.md` et
   `voix.md` avec la personne.
5. Créer la tâche du lundi avec le texte « Lancer ».

## La semaine

1. `CLAUDE.md` lit `moi.md`, `voix.md`, `memoire.md`.
2. Veille : last30days avec les sources de `moi.md` (Claude écrit le plan et
   fait la recherche web).
3. Idées : 10 LinkedIn (pack LinkedIn), 10 X (`x-post`).
4. Rédaction dans la voix, relecture par `relecteur.md` (0 grave, 5 légers
   au plus, 3 tours au plus).
5. Brouillons dans Buffer, puis un seul message numéroté pour tout le lot.
6. Après le « oui » : `social-buffer` programme (date précise, heure de
   Paris, anti-doublon) ; `semaines/AAAA-Sxx.md` et `memoire.md` mis à jour.
7. Semaine suivante : bilan par Buffer, règles proposées, écrites après le
   « oui ».

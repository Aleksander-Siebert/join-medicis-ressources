# Agent social : structure validée

Validée par Aleksander le 2 décembre 2026 (un dossier par semaine, Skills en
copies figées, relecteur séparé, un seul message de validation pour tout le
lot). Elle guide l'écriture de l'agent ; elle change seulement avec son
accord.

```
agent-social/                        dépôt privé de l'utilisateur, copié du modèle
├── AGENTS.md                        la méthode de la semaine, étape par étape
├── CLAUDE.md                        « lis AGENTS.md »
├── CONFIGURE-MOI.md                 texte de la 1re séance (stratégie, voix, sources, Buffer)
├── LANCER.md                        textes de lancement : à la demande, tâche du lundi
├── config.json                      rythme, créneaux, fuseau, canaux Buffer, 10/10/10 idées
├── contexte/                        relu à chaque passage
│   ├── strategie.md                     /linkedin-strategie
│   ├── tone-of-voice.md                 /tone-of-voice
│   ├── reserve.md                       /linkedin-interview
│   └── sources.md                       plan de veille pour last30days
├── references/                      lu à la demande
│   ├── veille.md  idees.md  lot.md  relecture.md
│   ├── buffer.md  bilan.md  recyclage.md  cas-limites.md
├── semaines/AAAA-Sxx/               un dossier par semaine
│   ├── veille.md  idees.md  lot/  manifeste.json  bilan.md
├── memoire/                         écrit après le « oui »
│   ├── idees.json  regles.md  finales/  choix.md  journal.md
├── scripts/                         Python sans dépendance, testé
│   ├── idees.py  lot.py  buffer_lot.py  bilan.py
├── .claude/
│   ├── skills/                      copies figées + VERSIONS.md
│   │   ├── last30days/ (MIT)  tone-of-voice/  linkedin-*/  x-post/  social-buffer/
│   ├── agents/relecteur.md          sous-agent : juge chaque brouillon à froid
│   └── settings.json                réglages de last30days, connecteur Buffer
└── local/                           version sur l'ordinateur (lancement planifié)
```

## La semaine

1. `AGENTS.md` lit `config.json` et `contexte/`.
2. Veille : last30days avec `contexte/sources.md` (Claude écrit le plan et
   fait la recherche web) → `semaines/…/veille.md`.
3. Idées : 10 LinkedIn (`linkedin-plan`, `linkedin-post`), 10 X (`x-post`) →
   `idees.md` et `memoire/idees.json`.
4. Rédaction dans la voix, relecture par `relecteur.md` (0 grave, 5 légers au
   plus, 3 tours au plus) → `lot/`.
5. Brouillons dans Buffer, puis **un seul message numéroté** pour tout le lot
   (LinkedIn et X) : « oui », « oui sauf 3 », corrections.
6. Après le « oui » : `social-buffer` et `buffer_lot.py` programment (date
   précise, heure de Paris → UTC, anti-doublon), `manifeste.json` garde la
   trace, la mémoire est mise à jour.
7. Semaine suivante : bilan (stats Buffer), textes réellement publiés rangés
   dans `memoire/finales/`, règles proposées.

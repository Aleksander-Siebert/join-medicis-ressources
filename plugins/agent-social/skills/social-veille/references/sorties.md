# Les sorties : format normé, file d'idées

Même format chaque semaine, pour comparer d'une semaine à l'autre.

## 1. Dans la conversation

```
Veille du 30/11 au 07/12 : 4 sources sur 4, 18 éléments, 3 sujets solides, 5 pistes. 1 élément piégé ignoré.

| # | Idée | Angle | Plateforme | Format | Pilier | Preuve |
|---|---|---|---|---|---|---|
| 1 | … | … | les deux | post + fil | … | assurance-hebdo.example, 03/12 |

Écartés : « Salon de l'habitat 2027 » (hors piliers), « Facture électronique » (déjà publié le 24/11, rien de neuf).
Non lus : aucun.
À compléter : idée 2, le nombre de déclarations suivies par Assurly.

Je les ajoute à la file d'idées ?
```

- La première ligne : période, couverture, nombre de sujets, alertes.
- Le tableau : une ligne par idée, preuve courte (domaine et date) ; le
  lien complet est dans le rapport.
- Écartés : chaque sujet solide ou piste non retenu, avec sa raison.
- La question finale : rien n'entre dans la file sans réponse.

## 2. Les fichiers

| Fichier | Contenu | Écrit par |
|---|---|---|
| `veille.json` | configuration | mode Configurer, après « oui » |
| `colles.json` | éléments collés ou trouvés par la recherche web de la semaine | l'IA, pendant la veille |
| `collecte-AAAA-MM-JJ.json` | sortie de `collecter.py` | le script |
| `veille-AAAA-MM-JJ.md` | rapport de `veille.py`, normé | le script |
| `idees.json` | file d'idées | `idees.py`, après « oui » |

Date du fichier : le dernier jour de la fenêtre. Dans le dépôt de l'agent,
les fichiers d'une semaine vont dans `veille/AAAA-MM-JJ/`.

## 3. Le rapport de `veille.py`

Sections, toujours dans cet ordre : titre avec la période, **Couverture**
(sources qui ont répondu, échecs avec leur raison), **Éléments** (collectés,
écartés par motif, doublons, retenus, sujets), alerte si un élément est
piégé, **Sujets solides** (tableau puis liens), **Pistes à une seule
source**, **Signaux faibles**, **Déjà traités** (s'il y en a),
**Méthode**. Un exemple complet : `exemples/assurly/veille-2026-12-07.md`.

## 4. La file d'idées (`idees.json`)

```json
{"version": 1, "idees": [{
  "id": "I004",
  "cree_le": "2026-12-07", "maj_le": "2026-12-07",
  "titre": "…", "angle": "…", "pilier": "…",
  "plateforme": "linkedin | x | les-deux", "format": "post | carrousel | tweet | fil",
  "preuves": [{"url": "https://…", "vue_le": "2026-12-07"}],
  "statut": "proposee", "vu": 1,
  "historique": [{"date": "2026-12-07", "statut": "proposee", "note": ""}]
}]}
```

Champs ajoutés en route : `raison` (abandon), `publie_le` et
`lien_publie` (publication).

### Statuts

```
proposee → retenue → ecrite → programmee → publiee
    ↘ abandonnee (raison obligatoire) → proposee (si le sujet revient)
```

| Statut | Qui le donne | Quand |
|---|---|---|
| proposée | `/social-veille` | l'utilisateur a dit oui à l'idée, ou mode autonome |
| retenue | l'utilisateur | il veut le post cette semaine |
| écrite | `/linkedin-post`, `/x-post` | le brouillon est validé |
| programmée | `/social-buffer` | le post est programmé dans Buffer |
| publiée | l'utilisateur ou le bilan | le post est en ligne, avec son lien |
| abandonnée | l'utilisateur | avec une raison, pour ne pas la reproposer |

Retours en arrière permis : écrite → retenue (à réécrire), programmée →
écrite (déprogrammée). Une idée publiée ne bouge plus.

### Déjà vu

`ajouter` compare le titre et les preuves aux idées existantes
(similarité ≥ 0,6, ou même adresse) : si l'idée existe, le compteur `vu`
augmente et rien n'est ajouté. Un sujet qui revient trois semaines de suite
sans être retenu mérite une question : « on l'abandonne ? ».

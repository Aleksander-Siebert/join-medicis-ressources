# joinmedicis.com : fichier de site

Le fichier de site de Join Médicis, éditeur de ce pack. Il sert d'exemple
réel : un fichier de site client se construit pareil, mais reste privé
(`~/.claude/seo/sites/<domaine>.md`, ou le ZIP de ton compte), jamais dans
un dépôt public.

Le Skill le lit seul quand la demande porte sur joinmedicis.com. Les scripts
lisent le bloc `reglages` avec `--site joinmedicis.com`.

Vérifié le 14 décembre 2026 sur les fichiers du site (dépôt
Aleksander-Siebert/join-medicis : `content/blog/README.md`,
`content/glossaire/README.md`).

## Le site

- **Ce qu'il fait** : des ressources en français pour les marketeurs (Skills,
  guides MCP, agents IA, glossaire, blog), testées et datées, avec leur guide
  d'installation.
- **Lecteurs** : marketeurs francophones, du débutant au praticien de l'IA.
- **Deux types de pages écrites** : les articles du blog (`/blog/…`) et les
  pages du glossaire (`/glossaire/<slug>`).

## Le ton

- Vouvoiement dans les articles et le glossaire.
- Style affirmatif, sans remplissage, sans tics d'IA : aucun verbe modal
  (« semble », « pourrait »).
- Chaque chiffre a sa source dans la phrase, en lien sur le nom de
  l'organisme (« ([Eurostat](https://…)) »), et un bloc `<Sources>` en fin
  d'article liste les pages consultées avec leur date.

## Typographie propre au site

- **Pourcentage collé au nombre : « 15% »** (règle permanente de Join
  Médicis, plus stricte que le défaut du pack).
- Aucun tiret cadratin ni demi-cadratin, aucun point-virgule dans le corps
  du texte, guillemets « ».

## Les articles du blog

Modèle annoté : `modules/seo-write/references/modele-article-blog.md`.

- En-tête : `title` (le H1, 120 caractères au plus), `description` (chapô et
  meta description, 260 au plus), `date`, `author`, `collection`, `cta`.
  `metaTitle` seulement si le title tag doit différer du H1.
- Introduction : la situation du lecteur en deux ou trois phrases, puis le
  résumé `>` : la réponse, un chiffre sourcé, ce que l'article montre, ce
  que le lecteur en retire.
- Questions fréquentes : composant `<Faq>`, réponses autonomes de 60 à 90
  mots, un lien au plus par réponse.
- Un tutoriel d'installation peut suivre des étapes numérotées : c'est son
  format, demandé (`--etapes`).

## Les pages du glossaire

Modèle annoté : `modules/seo-write/references/modele-glossaire.md`.
Contrôle : `--profil glossaire` (le gabarit porte le H1, pas de résumé, gras
des termes permis, registre encyclopédique).

- En-tête : `excerpt` (meta description), `metaTitle` facultatif, `updatedAt`.
- Le corps commence à `##` : « Qu'est-ce que le … ? », dont le premier
  paragraphe répond en une ou deux phrases.
- Un lien vers `/glossaire/<slug>` ne s'écrit que si la page de ce terme est
  publiée ; sinon le terme se met en gras.

## Réglages des contrôles

```reglages
domaine : joinmedicis.com
marques : Join Médicis
pourcentage : colle
etc_suspension : non
modaux : interdits
longueur : 800-1500
liens_internes : 5-9
resume : oui
etapes : non
```

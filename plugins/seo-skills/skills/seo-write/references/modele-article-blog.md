# Modèle réel : un article du blog Join Médicis

Un vrai article sert de gabarit, avec ce qui le rend solide et ce que les
contrôles du pack y relèvent. À lire avant de rédiger un article de blog, en
particulier pour joinmedicis.com (`sites/joinmedicis.com.md`).

- **Article** : « Est-ce qu'il existe des risques quand je télécharge un
  Skill, un agent ou un MCP ? », publié le 29 octobre 2026, environ
  2 100 mots visibles.
- **Adresse** : joinmedicis.com/blog/collections/data-protection/risques-telecharger-skill-agent-mcp
- **Fichier** : `content/blog/risques-telecharger-skill-agent-mcp.mdx` du
  dépôt Aleksander-Siebert/join-medicis (contenus sous licence CC BY 4.0).
- **Contrôles lancés le 14 décembre 2026** : `controle.py --site
  joinmedicis.com`, `affirmations.py --ymyl`.

## 1. Le gabarit

```markdown
---
title: "{{la question du lecteur, telle qu'il la pose : c'est le H1}}"
description: "{{la réponse et ce que l'article apporte, 260 caractères au plus : chapô et meta description}}"
date: {{AAAA-MM-JJ}}
author: {{slug de l'auteur}}
collection: {{collection du blog}}
cta: {{contribuer | ressources | test-niveau-ia | skill:<slug> | mcp:<slug> | agents…, voir content/blog/README.md}}
---

{{2 ou 3 phrases : la situation du lecteur, au moment où la question se pose.}}

> {{La réponse, avec un chiffre sourcé en lien sur le nom de la source.}}
> {{Ce que l'article montre.}} {{Ce que le lecteur en retire.}}

## {{Première question que le lecteur se pose}}

{{Une ou deux phrases qui répondent, puis le détail. Un tableau quand on compare.}}

## {{Les mots à connaître, si le sujet a un jargon}}

| Terme | En anglais | Ce que ça veut dire |
|---|---|---|

## {{Les faits, chiffres à l'appui}}

{{Chaque chiffre suivi de sa source en lien : « … 18% en France ([Insee](https://…)). »}}

## {{Ce que l'entreprise fait, avec ses propres preuves}}

## {{Les limites, honnêtement, et ce que le lecteur peut faire}}

<Sources>

- {{Éditeur}}, « [{{Titre de la page}}]({{URL}}) », {{date}}.

</Sources>
```

## 2. Ce qui rend cet article solide

**L'introduction part du lecteur, pas du sujet.**

> Vous avez trouvé un Skill qui rédige vos posts LinkedIn, un connecteur qui
> branche votre CRM sur Claude, un agent qui prépare vos rapports. Vous
> cliquez sur « Télécharger », et une question vous arrête : est-ce que je
> viens d'installer quelque chose de dangereux ?

**Le résumé répond tout de suite, chiffre sourcé compris.**

> Oui : une étude de janvier 2026 sur plus de 31 000 Skills publics en a
> trouvé plus d'un sur quatre avec au moins une faille ([Liu et
> al.](https://arxiv.org/abs/2601.10338)).

**Chaque chiffre porte sa source dans la phrase.** Les 22 affirmations
chiffrées de l'article sont sourcées : `affirmations.py --ymyl` rend
« 22 sourcées, 0 bloquante ».

> En France, l'ANSSI a traité 3 586 événements de sécurité en 2025 et relève
> une multiplication des exfiltrations de données
> ([ANSSI](https://cyber.gouv.fr/actualites/panorama-de-la-cybermenace-2025/)).

**Les sources sont primaires et datées** : agences publiques (Eurostat,
Insee, ENISA, ANSSI), articles de recherche, documentation officielle des
éditeurs. Le bloc `<Sources>` les reprend avec leur date.

**Une section dit les limites.** « Aucune analyse ne garantit le risque
zéro » : l'article ne promet pas plus que ce qu'il prouve.

**Un lien s'intègre dans une phrase qui sert le lecteur**, ancre au milieu :

> Sur chaque fiche de la [bibliothèque de Skills](/ressources/skills), par
> exemple celle du [pack SEO](/ressources/skills/seo-skills), le bouton
> « Sécurité », sous le téléchargement, ouvre le rapport.

## 3. Ce que les contrôles y relèvent

Sortie de `controle.py --site joinmedicis.com` (14 décembre 2026), avec la
correction proposée pour chaque constat :

| Constat | Correction |
|---|---|
| 4 liens internes, attendu 5 à 9 | Ajouter un lien utile, par exemple vers le guide d'installation, dont le H1 est « Comment installer un Skill sur votre IA (Claude, ChatGPT, Gemini, Mistral) » : « avant d'[installer un Skill sur votre IA](/blog/collections/skills-mcp/installer-skill-ia), lisez son fichier principal ». |
| Formule interdite « notre guide » | Avant : « Pour un Skill publié sur GitHub, notre guide montre comment [télécharger un Skill depuis GitHub](…) et le relire avant de l'importer. » Après : « Pour un Skill publié sur GitHub, [téléchargez-le depuis GitHub](…) et relisez-le avant de l'importer. » L'ancre reprend le H1 de la cible, « Comment télécharger un Skill depuis GitHub », adapté à la phrase. |
| Lexique IA « souligne » | Avant : « L'ANSSI le souligne dans ses recommandations sur l'IA générative ». Après : « L'ANSSI l'écrit dans ses recommandations sur l'IA générative ». |
| Résumé de 4 phrases (3 au plus) | Fusionner « Vous verrez… » et « Vous repartez… » en une phrase. |
| Title de 725 px, probablement coupé | Garder la question en H1, ajouter un `metaTitle` court qui garde les mots du début, par exemple « Risques d'un Skill, d'un agent ou d'un MCP : ce qu'il faut savoir » (558 px avec `meta.py`, sous le repère de 600 px). |
| 2 146 mots, hors de 800-1500 | Un guide long se décide au brief : fixer la cible avec `--longueur` (par exemple 1800-2200) plutôt que couper un contenu utile. |

Aucun faux positif sur cet article (vérifié par `evals/seo-write/test_v3_controle.py`,
sur une copie de l'article) : le H1 est lu dans l'en-tête `title`, une
source citée après chaque chiffre n'est pas un lien en double, et le titre
anglais d'une source (« Agent Skills in the Wild: … ») n'est pas une faute de
ponctuation.

## 4. À reprendre pour un nouvel article

1. La question du lecteur en H1, sa situation en introduction.
2. La réponse et un chiffre sourcé dans le résumé, trois phrases au plus.
3. Des sections qui répondent, un tableau quand on compare.
4. Chaque chiffre avec sa source primaire en lien, un bloc `<Sources>` daté.
5. Cinq à neuf liens internes, ancre tirée du H1 de la cible, jamais « notre
   guide » ni « la page X détaille ».
6. Une section honnête sur les limites, puis ce que le lecteur peut faire.

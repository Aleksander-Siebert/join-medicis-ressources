# Modèle réel : une page du glossaire Join Médicis

Une vraie page de glossaire sert de gabarit, avec ce qui la rend utile et ce
que les contrôles du pack y relèvent. À lire avant d'écrire ou de relire une
page de glossaire, de définition ou d'encyclopédie.

- **Page** : « GEO (Generative Engine Optimization) », mise à jour le
  13 octobre 2026, environ 970 mots visibles.
- **Adresse** : joinmedicis.com/glossaire/geo-generative-engine-optimization
- **Fichier** : `content/glossaire/geo-generative-engine-optimization.md` du
  dépôt Aleksander-Siebert/join-medicis (contenus sous licence CC BY 4.0).
- **Contrôles lancés le 14 décembre 2026** : `controle.py --profil
  glossaire --site joinmedicis.com`, `affirmations.py`, `liens.py`.

Le profil `glossaire` sait qu'une page de glossaire n'est pas un article : le
gabarit du site porte le H1 (le nom du terme), il n'y a ni résumé ni CTA, le
gras marque les termes définis, et le registre encyclopédique ne demande ni
« je » ni « vous » (`detect.py --profil glossaire`).

## 1. Le gabarit

```markdown
---
metaTitle: "{{Terme}} : définition et guide"
excerpt: "{{Ce que fait le terme, en une phrase, puis ce que la page apporte : c'est la meta description.}}"
updatedAt: "{{AAAA-MM-JJ}}"
---

## Qu'est-ce que le {{terme}} ?

Le **{{terme}}** ({{forme développée}}) désigne {{définition en une phrase}}.

{{Pourquoi la notion change quelque chose pour le lecteur, en un paragraphe.}}

*Aussi connu sous : {{synonymes}}.*

## {{Un peu d'histoire : qui a formalisé le terme, quand, où}}

## {{Le terme et son voisin : quelle différence}}

## {{Ce que la recherche ou les sources officielles ont mesuré}}

## {{Comment l'appliquer concrètement}}

## Questions fréquentes sur le {{terme}}

**{{Question telle que le lecteur la pose ?}}**
{{Réponse autonome, courte, un lien au plus.}}

## {{Comment décider / à retenir}}
```

## 2. Ce qui rend cette page utile

**La définition tient dans la première phrase**, terme en gras, exemples
nommés, lien vers une page voisine publiée :

> Le **GEO** (Generative Engine Optimization) désigne l'ensemble des
> techniques qui visent à améliorer la visibilité d'un contenu dans les
> réponses générées par les moteurs de recherche génératifs (ChatGPT,
> Perplexity, Copilot, Google [AI Overviews](/glossaire/ai-overviews))
> plutôt que dans une liste classique de liens.

**La différence avec le voisin est posée en clair** (« GEO et SEO : quelle
différence »), et l'AEO, notion proche, est renvoyée vers sa propre page avec
une ancre qui reprend son H1 exact, « AEO (Answer Engine Optimization) ».

**La FAQ répond en une ou deux phrases**, questions en gras seules sur leur
ligne, ce que le pack ne compte pas comme du gras de phrase :

> **Le GEO remplace-t-il le référencement Google classique ?**
> Non. Un bon référencement SEO reste la base, le GEO s'y ajoute pour capter
> la visibilité dans les réponses génératives plutôt que dans la liste de
> liens.

**La page finit sur une décision**, pas sur une conclusion : « Comment
décider si vous devez investir dans le GEO maintenant ».

## 3. Ce que les contrôles y relèvent

Sorties du 14 décembre 2026, avec la correction proposée :

| Constat | Script | Correction |
|---|---|---|
| Verbe modal « semblent » (« les moteurs génératifs semblent citer en priorité des sources perçues comme impartiales ») | `controle.py` | Dire ce que la source a observé, ou retirer la phrase si aucune source ne le montre. |
| URL en double : `/glossaire/aeo-answer-engine-optimization` (deux fois) | `liens.py` | Garder le lien de la section « GEO et SEO », retirer celui de la FAQ (un lien par URL). |
| Ancre d'un seul mot « AEO » (FAQ) | `liens.py` | Elle disparaît avec le doublon. Sinon, reprendre le H1 : « AEO (Answer Engine Optimization) ». |
| « 30 à 40 % » et « 100 % » : pourcentage détaché | `controle.py --site joinmedicis.com` | Règle du site : « 30 à 40% », « 100% ». |
| 4 affirmations sans source (l'étude fondatrice, ses chiffres, la date de novembre 2023) | `affirmations.py` | Lier l'article de recherche cité (Princeton et IIT Delhi, conférence KDD 2024) dans « Un peu d'histoire » : {{à compléter : URL de l'article}}. Les phrases suivantes du même paragraphe en héritent (« selon la même source »). |
| Voix passive « sont déjà cités par » | `controle.py` | « Perplexity et les réponses génératives de Google citent-ils déjà vos contenus… ». |

Rien d'autre n'est relevé (vérifié par `evals/seo-write/test_v3_controle.py`,
sur une copie de la page) : pas de faux positif sur les questions de FAQ en
gras, sur l'absence de résumé, de CTA ou de H1 dans le texte, ni sur le
registre sans « je ».

## 4. À reprendre pour une nouvelle page

1. La définition dans la première phrase, terme en gras, exemples nommés.
2. Les synonymes en italique (« Aussi connu sous »).
3. L'origine datée et sourcée (organisme, publication, date).
4. La différence avec la notion voisine, en lien vers sa page si elle est
   publiée, sinon le terme en gras.
5. Les chiffres avec leur source primaire, nommée une fois par paragraphe.
6. Une FAQ courte, un lien au plus par réponse, aucune URL en double.
7. Une fin qui aide à décider.

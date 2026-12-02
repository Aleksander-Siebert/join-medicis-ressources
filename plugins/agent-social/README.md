# Agent social Join Médicis

![version-0.1.0](https://img.shields.io/badge/version-0.1.0-lightgrey) ![statut-en développement](https://img.shields.io/badge/statut-en%20d%C3%A9veloppement-orange)

Un agent IA open-source pour publier sur LinkedIn et X dans sa propre voix,
chaque semaine : il trouve les sujets dont on parle, propose des idées avec
leurs preuves, rédige avec les Skills Join Médicis, et programme dans Buffer
**après ta validation**. Rien n'est publié sans toi.

> Statut : en développement (décembre 2026). Décision du 2 décembre 2026 :
> la veille passera par [last30days](https://github.com/mvanhorn/last30days-skill)
> (MIT), pas par `/social-veille`, retiré du plan ; sa file d'idées sera
> reprise dans l'agent. Le reste suit `recherche/agent-social/MATRICES.md`
> à la racine du dépôt.

## Écrit puis retiré du plan

### `/social-veille` : de quoi parler cette semaine

Retiré le 2 décembre 2026 au profit de last30days. Le code reste dans le
dossier jusqu'à ce que sa file d'idées soit reprise par l'agent.

- Lit les flux RSS des médias que tu choisis (13 flux français et
  anglophones testés le 2 décembre 2026), Hacker News, et ce que la
  recherche web de Claude ou toi-même apportez : posts LinkedIn ou X, fils
  Reddit, newsletters.
- Un script écarte le hors sujet, les doublons et le hors période, puis
  regroupe par histoire et classe chaque sujet de 0 à 100. Le score
  combine la pertinence pour tes piliers, le nombre de sources, l'engagement
  mesuré et la fraîcheur. Quand rien ne ressort, il le dit : « rien de
  solide cette semaine ».
- Claude juge ensuite chaque sujet : il regroupe par thème, vérifie dates et
  chiffres à la source et se demande ce que tu peux y ajouter. Il propose 5 à
  8 idées de posts, chacune avec son angle, sa plateforme, son format et sa
  preuve datée.
- Les idées vont dans une file qui retient le déjà vu et le déjà publié.

Français d'abord : accents, pluriels, mots vides et sigles (« IA ») sont
traités. Un texte qui ne partage que « de, les, pour » avec tes thèmes
n'est pas jugé pertinent (testé).

## Ce qui vient ensuite

1. `/x-post` (pack `x-skills`) : tweets et fils, compteur de caractères
   juste pour la typographie française, consignes tirées du code ouvert de
   l'algorithme de X.
2. `/social-buffer` : programmation dans Buffer après validation du lot,
   heure de Paris, anti-doublon.
3. L'agent : la semaine de bout en bout, sur claude.ai/code avec une tâche
   planifiée, puis dans un projet Cowork.

## Installer `/social-veille` (Claude Code)

```
cp -r skills/social-veille ~/.claude/skills/
```

Puis, dans Claude Code : « configure ma veille ». Python 3.9 ou plus, sans
dépendance.

## Tests

```
python3 evals/tout_tester.py
```

## Licence et crédits

MIT. Sources et inspirations : [`CREDITS.md`](CREDITS.md).

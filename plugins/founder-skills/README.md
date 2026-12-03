<div align="center">

<img src="docs/media/banniere.svg" width="100%" alt="Founder, par Join Médicis : tester un projet avant de dépenser, des décisions, des preuves, rien d'inventé">

<br>

**Tester un projet, une offre ou une activité avant de dépenser.**<br>
Un entretien sans complaisance qui transforme une idée en décisions, puis les preuves qui manquent. **Rien n'est inventé, rien n'est enregistré sans ton « oui ».**

<!-- github-seulement -->
[![Version](https://img.shields.io/badge/version-0.1.0-0E3F2D)](#versions)
[![Tests](https://img.shields.io/badge/tests-48%20au%20vert-2D7259)](#preuves)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-B89253)](LICENSE)
[![Python](https://img.shields.io/badge/Python%203-sans%20d%C3%A9pendance-34495E?logo=python&logoColor=white)](#les-scripts)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-plugin-D97757?logo=claude&logoColor=white)](#claude-code)
[![claude.ai](https://img.shields.io/badge/claude.ai-ZIP%20importable-D97757)](#claudeai)
[![Autres IA](https://img.shields.io/badge/ChatGPT%20%C2%B7%20Gemini%20%C2%B7%20Mistral-compatibles-525049)](#chatgpt-gemini-mistral)
[![Étoiles GitHub](https://img.shields.io/github/stars/Aleksander-Siebert/join-medicis-ressources?style=social)](https://github.com/Aleksander-Siebert/join-medicis-ressources)

[**Installer**](#installer) · [Premier passage](#premier-passage) · [Les Skills](#les-skills) · [En images](#en-images) · [Crédits](CREDITS.md)
<!-- /github-seulement -->

<img src="docs/media/capture-etat.svg" width="760" alt="Sortie réelle de etat.py sur l'exemple : 16 faits utilisables sur 36, chaque fait à revoir avec sa raison">

<sub>Sortie réelle de l'état du projet sur l'exemple du pack : ce qui est prouvé, ce qui reste à confirmer, et pourquoi.</sub>

</div>

> **Version 0.1 : Skill modèle.** `/founder-grill` est prêt. Les huit
> autres Skills suivront sur le même gabarit.

---

## Pourquoi

Une idée floue coûte cher : chaque décision prise ensuite s'appuie dessus.
Les Skills de création d'entreprise qui circulent sont complaisants quand
l'idée plaît, comptent une liste d'attente comme une preuve de demande, et
remplissent les trous par des chiffres inventés. Ils sont aussi pensés pour
le marché américain.

**Founder interroge jusqu'à ce que rien ne reste supposé.** Il pose ses
questions par vagues, recommande une réponse à chacune, prend position, et
sépare ce qui est prouvé de ce qui est espéré. Chaque fait porte une
étiquette, une date et une source.

## Les Skills

<table>
<tr>
<td width="64" align="center"><img src="docs/media/icones/founder-grill.svg" width="44" alt=""></td>
<td><b><code>/founder-grill</code></b><br>L'étape 0 et le Skill à rappeler à tout moment. Questions par vagues, chacune avec une réponse recommandée : personne précise, preuve de demande, statu quo, plus petit produit payant, observation, avenir, payeur, dix premiers clients, moyens, critère d'arrêt. Adapté au stade (idée, premiers utilisateurs, clients payants) et au profil (porteur de projet, entreprise existante, accompagnateur, indépendant). Diagnostic de la cause d'échec la plus probable et du Skill suivant.</td>
<td width="150"><code>etat.py</code></td>
</tr>
<tr>
<td width="64" align="center"><sub>à venir</sub></td>
<td><b><code>/founder-conseil</code></b> · trois lentilles tirées de livres votent sur le projet · <b><code>/founder-marche</code></b> · concurrents, statu quo, positionnement · <b><code>/founder-clients</code></b> · entretiens réels, panel simulé encadré · <b><code>/founder-offre</code></b> · offre et prix · <b><code>/founder-finances</code></b> · marges, seuil, trésorerie en euros · <b><code>/founder-traction</code></b> · AARRR et product-market fit · <b><code>/founder-lancement</code></b> · test réel, nom, compte à rebours · <b><code>/founder-dossier</code></b> · business plan à verdict calculé</td>
<td width="150"></td>
</tr>
</table>

Chaque Skill marche seul et lit ce que les autres ont écrit dans le dossier
`founder/` du projet. Si le pack Fondation est installé, Founder lit aussi
`entreprise.md` et ne repose pas les questions déjà répondues.

## Premier passage

Rien à préparer : aucun fichier à créer ni à remplir avant de commencer. Au
premier passage, `/founder-grill` constate qu'il n'y a pas encore de dossier
`founder/`, pose ses questions par vagues, puis écrit `founder/projet.md`
après ton « oui ». Les Skills suivants lisent ce fichier et le complètent.

Le prompt à copier pour démarrer :

```text
/founder-grill
Mon projet en une phrase : {{à compléter}}
Où j'en suis : idée, premiers utilisateurs ou clients payants
Mon profil : porteur de projet, entreprise existante, accompagnateur ou indépendant
À la fin, montre-moi founder/projet.md en entier pour que je le garde.
```

Où garder `projet.md` ensuite :

| Outil | Ce que tu fais |
|---|---|
| Claude Code | Rien : le Skill écrit `founder/projet.md` dans ton dossier de travail après ton « oui ». |
| claude.ai | Lance le grill dans un Projet dédié à ton idée. À la fin, enregistre le fichier montré sous `projet.md` et ajoute-le aux connaissances du Projet : chaque conversation du Projet le lit. |
| ChatGPT, Gemini, Mistral | Enregistre le fichier, puis ajoute-le aux fichiers d'un projet si ton IA en propose, sinon joins-le au début de la conversation suivante. |

Un projet = un dossier `founder/` (ou un Projet). Un accompagnateur qui suit
plusieurs créateurs en garde un par créateur.

## En images

Sorties réelles des scripts, sur les fichiers du pack, régénérées à chaque
version (`outils/visuels/capture.py`).

<p align="center"><img src="docs/media/capture-vide.svg" width="820" alt="etat.py sur le modèle vide : VIDE, aucun fait utilisable"><br>
<sub><b>Le même contrôle sur le modèle vide</b> · VIDE, pas un score flatteur.</sub></p>

## Installer

### Claude Code

Copie le Skill dans tes Skills personnels :

```bash
git clone https://github.com/Aleksander-Siebert/join-medicis-ressources.git
cp -r join-medicis-ressources/plugins/founder-skills/skills/founder-grill ~/.claude/skills/
```

Le pack rejoindra le marketplace `join-medicis` quand ses neuf Skills
seront prêts.

### claude.ai

Construis le ZIP avec `claude-ai/build.sh founder-skills.zip`, puis
importe-le dans Personnaliser → Skills. Les fichiers du projet vont dans les
connaissances de ton Projet.

### ChatGPT, Gemini, Mistral

Importe le ZIP de la fiche du pack sur
[joinmedicis.com](https://joinmedicis.com/ressources/skills) : dans ChatGPT
(Plugins → Skills → Ajouter), Gemini (Personnaliser → Compétences → Créer →
Importer) ou Mistral Vibe (Work → Contexte → Skills → Importer). Le [guide
d'installation](https://joinmedicis.com/blog/collections/skills-mcp/installer-skill-ia) détaille chaque parcours. Sans import, colle le contenu de
`skills/founder-grill/SKILL.md` dans les instructions d'un Projet et mets
`templates/projet.md` dans ses connaissances.

## Les scripts

Python 3, sans dépendance :

```bash
python3 commun/etat.py founder/
python3 commun/etat.py founder/projet.md --json
```

Codes de sortie : 0 rien à revoir · 2 à revoir · 3 vide ou absent · 1 erreur
d'usage. `etat.py` signale aussi un fichier plus ancien que ceux dont il
dépend (des finances calculées avant le dernier changement d'offre) et
propose le Skill suivant.

## Ce qui tient le pack

<table>
<tr>
<td width="56" valign="top"><img src="docs/media/icones/pilier-vagues.svg" width="44" alt=""></td>
<td><b>Des vagues, pas un questionnaire.</b> Toutes les questions qui ne dépendent d'aucune réponse en attente, chacune avec une recommandation qu'un « oui » accepte. Les faits se cherchent, les décisions se demandent, et rien n'est conclu sans ton accord. Méthode reprise du Skill <code>grilling</code> de Matt Pocock.</td>
</tr>
<tr>
<td width="56" valign="top"><img src="docs/media/icones/pilier-etiquettes.svg" width="44" alt=""></td>
<td><b>Des étiquettes sur chaque fait.</b> <code>LIVE</code> (vrai aujourd'hui, vérifiable), <code>À CONFIRMER</code> (déduit, espéré, dit par un tiers), <code>RETIRÉ</code> (abandonné ou réfuté par un test). Les mêmes que dans les packs Fondation, LinkedIn, SEO et GEO.</td>
</tr>
<tr>
<td width="56" valign="top"><img src="docs/media/icones/pilier-reel.svg" width="44" alt=""></td>
<td><b>Le réel avant le simulé.</b> L'intérêt n'est pas la demande ; un test réel prime sur toute simulation ; les repères de praticiens sont dits comme tels (<a href="commun/faits.md"><code>commun/faits.md</code></a>). Pas d'avis juridique ni fiscal : des questions, et les sources officielles.</td>
</tr>
</table>

## Preuves

```bash
python3 evals/tout_tester.py
```

**48 tests** : le script d'état, le Skill modèle et l'intégrité du pack.
L'éval à l'aveugle contre `founder-skill` (Jake Schincariol) portera sur des
idées autour de Join Médicis, testées comme hypothèses ; ses résultats
seront publiés dans [`evals/RESULTATS.md`](evals/RESULTATS.md), défaites
comprises.

## Versions

Chaque version garde ce qui marche et ajoute ce que l'usage a demandé.

- **0.1.0** · 2 décembre 2026 · Première version : le socle commun et le
  Skill modèle `/founder-grill`.
  - Un entretien par vagues, avec une réponse recommandée par question.
  - Dix questions qui forcent la précision, choisies selon le stade et le
    profil, et un diagnostic de la cause d'échec la plus probable.
  - Un dossier de projet vérifiable : chaque fait est étiqueté, daté et
    sourcé, et `etat.py` dit ce qui manque.

  Les huit autres Skills suivront sur ce modèle.

## Crédits et licence

MIT. Les sources d'inspiration sont dans [CREDITS.md](CREDITS.md), les
mentions de licence dans [LICENSE](LICENSE).

<div align="center">
<br>
<sub>Un pack <a href="https://joinmedicis.com">Join Médicis</a>, la bibliothèque IA gratuite des marketeurs francophones.</sub>
</div>

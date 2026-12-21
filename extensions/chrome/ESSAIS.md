# Essais avant la publication

Dix essais, environ quinze minutes, avec la dernière version du ZIP. À faire
par toi et tes testeurs, idéalement sur un Mac et sur un PC Windows. Pour
chaque essai qui bloque : une capture, le système (Mac, Windows) et la
version de Chrome (menu ⋮, Aide, À propos de Google Chrome).

## Installer

1. **Installation.** Décompresse le ZIP, ouvre `chrome://extensions`, active
   le « Mode développeur », clique « Charger l'extension non empaquetée » et
   choisis le dossier.
   - [ ] La page de présentation de l'extension sur joinmedicis.com s'ouvre
         une fois, toute seule.
   - [ ] Épingle l'icône : un clic ouvre le panneau à droite.
2. **Raccourci clavier.** Ferme le panneau, puis tape Alt+Maj+S (Option+Maj+S
   sur Mac).
   - [ ] Le panneau s'ouvre. Sinon, note si un autre logiciel utilise déjà
         ce raccourci.

## Utiliser

3. **Un dépôt à plusieurs Skills.** Ouvre
   `github.com/Aleksander-Siebert/join-medicis-ressources`.
   - [ ] La liste des Skills s'affiche, chacun avec sa description.
4. **Import dans Claude.** Choisis un Skill, la tuile Claude, puis
   « Télécharger et ouvrir Claude ».
   - [ ] La page d'import de Claude s'ouvre ; le ZIP s'importe sans erreur.
5. **Import dans ChatGPT, Gemini et Mistral.** Même Skill, une tuile à la
   fois.
   - [ ] Chaque page d'import s'ouvre ; noter l'IA qui refuse le ZIP et son
         message exact.
6. **Gros Skill.** Ouvre un Skill de plus de 200 fichiers (par exemple brag,
   avec ses effets sonores).
   - [ ] Tuile Claude « ! » : le ZIP réduit s'importe dans Claude.
   - [ ] Tuile Gemini : le ZIP sans les sons s'importe dans Gemini.
7. **Claude Code.** Même gros Skill, tuile Claude Code, « Télécharger pour
   Claude Code », puis « Copier la commande ».
   - [ ] Colle la commande dans le Terminal (Mac) ou PowerShell (Windows) :
         elle affiche « Skill installé ».
   - [ ] Dans Claude Code, `/skills` liste le Skill.
   - [ ] Variante : « Copier la demande pour Claude Code », collée dans
         Claude Code, fait l'installation.

## Sécurité et réglages

8. **Relecture par IA.** Ouvre « Sécurité », puis le bouton Claude, puis
   ChatGPT, sous « Faire relire par mon IA ».
   - [ ] La conversation s'ouvre avec le prompt déjà saisi (petit Skill) ou
         prête à recevoir le collage (gros Skill).
   - [ ] Le prompt ne part pas tout seul : il attend que tu l'envoies.
9. **Réglages.** Clique le rouage en bas à droite.
   - [ ] « Sombre » change le thème, qui reste après un rechargement.
   - [ ] « English » passe le panneau en anglais ; « Français » revient.
   - [ ] « Signaler un problème » ouvre le dépôt GitHub de l'extension.
10. **Hors de GitHub.** Ouvre un autre site, puis reviens sur GitHub.
    - [ ] Hors de GitHub, le panneau garde le dernier rapport ; sur une
          page GitHub, il se met à jour.

Résultats à renvoyer : la liste des cases non cochées, avec leurs captures.

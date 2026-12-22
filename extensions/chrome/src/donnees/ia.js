// Où et comment importer un Skill dans chaque IA, en français et en anglais.
// Sources : les guides Join Médicis (captures datées d'un compte réel, en
// français) et les pages d'aide officielles (en anglais, relues le
// 19 décembre 2026 pour les libellés anglais). Les interfaces changent
// vite : quand les deux divergent, l'étape donne le chemin vu en capture,
// puis l'autre chemin. Chaque fiche porte ses dates.
//
// `importer` : page ouverte juste après le téléchargement, là où l'on dépose
// le ZIP. Claude : adresse relevée par Join Médicis le 18 décembre 2026 ;
// les trois autres : liens « Télécharger et importer » du site joinmedicis.com
// (src/lib/skill-install.ts, 20 novembre 2026). À retester régulièrement.

export const VERIFIE_LE = "2026-12-19";

export const IA = [
  {
    id: "claude",
    nom: "Claude",
    page: "https://claude.ai/plugins",
    importer: "https://claude.ai/plugins/new/upload",
    // Relecture par l'IA : nouvelle conversation, prompt pré-rempli par
    // l'adresse (?q=) quand il est court. Pré-remplissage non documenté par
    // les éditeurs (le site joinmedicis.com s'en sert pour l'audit GEO) : le
    // prompt est toujours copié aussi.
    relecture: { page: "https://claude.ai/new", parametre: "q" },
    guide: {
      fr: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-claude",
      en: "https://support.claude.com/en/articles/12512180-use-skills-in-claude",
    },
    etapes: {
      fr: [
        "La page d'import de Claude vient de s'ouvrir : choisis le ZIP téléchargé (dossier Téléchargements).",
        "L'exécution de code doit être activée : les Skills en ont besoin.",
      ],
      en: [
        "Claude's import page has just opened: choose the downloaded ZIP (Downloads folder).",
        "Code execution must be on (Settings > Capabilities, “Code execution and file creation”): Skills need it.",
      ],
    },
    notes: {
      fr: [
        "Si la page ne s'ouvre pas : « Plug-ins » dans la barre latérale, onglet « Skills », « Ajouter », puis « Importer un plug-in » (interface anglaise : « Add », puis « Upload plugin »).",
        "Ancienne interface : « Personnaliser », onglet « Skills », bouton « + Ajouter ».",
        "Le dossier du ZIP porte le nom du champ name : Claude refuse le ZIP sinon.",
        "Skills disponibles avec les offres Free, Pro, Max, Ultra, Team et Enterprise (aide Claude lue le 19 décembre 2026).",
        "Au-delà de 200 fichiers, Claude refuse le ZIP : l'extension retire les plus gros dossiers de médias. Pour le Skill complet, choisis Claude Code.",
      ],
      en: [
        "If the page does not open: “Plugins” in the sidebar (or claude.ai/plugins), “Add”, then “Upload plugin”. The Skill appears under “Your plugins”.",
        "Older layout: “Customize > Skills”, the “+” button, “+ Create skill”, then “Upload a skill”.",
        "The folder in the ZIP is named after the name field: Claude rejects the ZIP otherwise.",
        "Skills are available on the Free, Pro, Max, Ultra, Team and Enterprise plans (Claude help, read on 19 December 2026).",
        "Above 200 files, Claude rejects the ZIP: the extension leaves out the largest media folders. For the full Skill, pick Claude Code.",
      ],
    },
    // 200 fichiers au plus : message de la page d'import, « Zip contains too
    // many files (maximum 200) », relevé par Join Médicis le 19 décembre
    // 2026 (les pages d'aide ne donnent pas de chiffre). `reduire` : au-delà,
    // le ZIP pour Claude retire les plus gros dossiers de médias ; Claude
    // Code reçoit le Skill complet.
    limites: { fichiers: 200 },
    reduire: true,
    scripts: "oui",
    sources: [
      { libelle: { fr: "Page d'import, relevée par Join Médicis le 18 décembre 2026 (limite de 200 fichiers le 19)", en: "Import page, noted by Join Médicis on 18 December 2026 (200-file limit on the 19th)" }, url: "https://claude.ai/plugins/new/upload" },
      { libelle: { fr: "Guide Join Médicis, capture du 20 novembre 2026", en: "Join Médicis guide (in French), screenshot of 20 November 2026" }, url: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-claude" },
      { libelle: { fr: "Aide Claude, lue le 19 décembre 2026", en: "Claude help, read on 19 December 2026" }, url: "https://support.claude.com/en/articles/12512180-use-skills-in-claude" },
      { libelle: { fr: "Documentation Claude, lue le 18 décembre 2026", en: "Claude documentation, read on 18 December 2026" }, url: "https://claude.com/docs/skills/how-to" },
    ],
  },
  {
    id: "claude-code",
    nom: "Claude Code",
    page: "https://code.claude.com/docs/en/skills",
    // Pas de page d'import : le Skill s'installe dans ~/.claude/skills/<nom>/
    // (lib/claude-code.js). Le même dossier sert l'onglet « Code » de Claude
    // Desktop.
    importer: null,
    guide: { fr: "https://code.claude.com/docs/en/skills", en: "https://code.claude.com/docs/en/skills" },
    etapes: {
      fr: [
        "Le ZIP est téléchargé. Copie la commande et colle-la dans le Terminal (PowerShell sous Windows) : elle installe le Skill dans ~/.claude/skills/, le dossier des Skills de tous tes projets.",
        "Ou copie la demande et colle-la dans Claude Code : il fait l'installation lui-même.",
        "Dans Claude Code, tape /skills : le Skill apparaît sans redémarrer (sinon, tape /reload-skills).",
      ],
      en: [
        "The ZIP is downloaded. Copy the command and paste it into Terminal (PowerShell on Windows): it installs the Skill in ~/.claude/skills/, the Skills folder for all your projects.",
        "Or copy the request and paste it into Claude Code: it does the install itself.",
        "In Claude Code, type /skills: the Skill shows up without a restart (otherwise, type /reload-skills).",
      ],
    },
    notes: {
      fr: [
        "Claude Desktop : l'onglet « Code » est Claude Code et lit le même dossier ~/.claude/skills/.",
        "La documentation de Claude Code ne fixe pas de nombre maximal de fichiers : le Skill est installé en entier.",
        "Un Skill importé sur claude.ai arrive aussi dans Claude Code (version 2.1.273 ou plus, connecté avec le même compte Claude).",
        "Si ton navigateur enregistre les téléchargements ailleurs que dans Téléchargements (~/Downloads), change ce chemin dans la commande.",
      ],
      en: [
        "Claude Desktop: the “Code” tab is Claude Code and reads the same ~/.claude/skills/ folder.",
        "The Claude Code documentation sets no maximum number of files: the Skill is installed in full.",
        "A Skill uploaded on claude.ai also reaches Claude Code (version 2.1.273 or later, signed in with the same Claude account).",
        "If your browser saves downloads somewhere other than Downloads (~/Downloads), change that path in the command.",
      ],
    },
    limites: {},
    scripts: "oui",
    sources: [
      { libelle: { fr: "Documentation Claude Code (Skills), lue le 19 décembre 2026", en: "Claude Code documentation (Skills), read on 19 December 2026" }, url: "https://code.claude.com/docs/en/skills" },
      { libelle: { fr: "Documentation Claude Code (application de bureau), lue le 19 décembre 2026", en: "Claude Code documentation (desktop app), read on 19 December 2026" }, url: "https://code.claude.com/docs/en/desktop" },
      { libelle: { fr: "Aide Claude (synchronisation avec Claude Code), lue le 19 décembre 2026", en: "Claude help (sync with Claude Code), read on 19 December 2026" }, url: "https://support.claude.com/en/articles/12512180-use-skills-in-claude" },
    ],
  },
  {
    id: "chatgpt",
    nom: "ChatGPT",
    page: "https://chatgpt.com/",
    importer: "https://chatgpt.com/skills",
    relecture: { page: "https://chatgpt.com/", parametre: "q" },
    guide: {
      fr: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-chatgpt",
      en: "https://help.openai.com/en/articles/20001066",
    },
    etapes: {
      fr: [
        "La page Skills de ChatGPT vient de s'ouvrir. Sinon : « Personnaliser » (ou « Plugins ») dans la barre latérale, puis « Skills ».",
        "Clique « Ajouter », puis « Importer depuis votre ordinateur ».",
        "Choisis le ZIP téléchargé.",
        "ChatGPT analyse le Skill avant de l'activer : il peut le marquer « Needs Review » ou « Blocked ».",
      ],
      en: [
        "ChatGPT's Skills page has just opened. Otherwise: “Plugins” in the sidebar, then the “Skills” tab of the Plugin Directory.",
        "Select “Add”, then “Upload from your computer”.",
        "Choose the downloaded ZIP.",
        "ChatGPT scans the Skill before turning it on: it can mark it “Needs Review” or “Blocked”.",
      ],
    },
    notes: {
      fr: [
        "La page d'aide cite les offres Business, Enterprise, Healthcare et Edu ; l'import fonctionne aussi avec Plus (constat Join Médicis du 18 décembre 2026).",
      ],
      en: [
        "The help page lists the Business, Enterprise, Healthcare and Edu plans; import also works with Plus (Join Médicis, 18 December 2026).",
      ],
    },
    limites: {},
    scripts: "oui",
    sources: [
      { libelle: { fr: "Guide Join Médicis, capture du 20 novembre 2026", en: "Join Médicis guide (in French), screenshot of 20 November 2026" }, url: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-chatgpt" },
      { libelle: { fr: "Aide ChatGPT, lue le 19 décembre 2026", en: "ChatGPT help, read on 19 December 2026" }, url: "https://help.openai.com/en/articles/20001066" },
    ],
  },
  {
    id: "gemini",
    nom: "Gemini",
    page: "https://gemini.google.com/",
    importer: "https://gemini.google.com/customize/skills",
    relecture: { page: "https://gemini.google.com/app" }, // pas de pré-remplissage connu
    guide: {
      fr: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-gemini",
      en: "https://support.google.com/gemini/answer/17094296?hl=en",
    },
    etapes: {
      fr: [
        "La page « Compétences » de Gemini vient de s'ouvrir. Sinon : « Personnaliser » dans la barre latérale (ou « Plus », puis « Personnaliser »), onglet « Compétences ».",
        "Clique « Créer », puis « Importer », et choisis le ZIP téléchargé.",
        "Vérifie la compétence, puis clique « Créer ».",
      ],
      en: [
        "Gemini's Skills page has just opened. Otherwise: “Customize” in the sidebar (if you don't see it, first “More”), then “Skills” at the top.",
        "Click “Create”, then “Upload”, choose the downloaded ZIP and click “Open”.",
        "Review the skill, then click “Create” at the top.",
      ],
    },
    notes: {
      fr: [
        "Réservé aux comptes de 18 ans et plus.",
        "Les scripts qui ont besoin d'Internet ne fonctionnent pas dans Gemini.",
        "Gemini ne publie pas de nombre maximal de fichiers ; un Skill de 291 fichiers (dont 265 sons) a été refusé pour « trop de fichiers » (constat Join Médicis du 18 décembre 2026).",
      ],
      en: [
        "For accounts of people aged 18 and over.",
        "Scripts that need the Internet do not work in Gemini.",
        "Gemini publishes no maximum number of files; a 291-file Skill (265 of them sounds) was rejected for “too many files” (Join Médicis, 18 December 2026).",
      ],
    },
    limites: { octets: 100 * 1024 * 1024 },
    // Types de fichiers : page d'aide 17094296, section « Importer un fichier
    // ou un dossier », lue le 18 décembre 2026 (en anglais le 19). La fenêtre
    // d'import affiche un résumé plus court (« PDF, CSV, PY, TXT et MD »). Les
    // fichiers texte d'un autre type passent ; audio, vidéo, archives et les
    // types listés comme non pris en charge sont retirés du ZIP pour Gemini.
    formats: {
      acceptes: [".docx", ".pdf", ".rtf", ".tex", ".log", ".md", ".rst", ".txt", ".markdown", ".odt", ".csv", ".ods", ".xlsx", ".odp", ".pptx",
        ".jpg", ".png", ".svg", ".gif", ".heic", ".ico", ".jpeg", ".tif", ".webp", ".py", ".sh", ".ipynb", ".js", ".css", ".html", ".htm",
        ".env", ".json", ".toml", ".xml", ".yaml", ".yml"],
      refuses: [".doc", ".xls", ".ppt", ".raw", ".cs", ".kt", ".kts", ".php", ".r", ".rb", ".scala", ".swift", ".ts", ".jsx", ".tsx", ".sql",
        ".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac", ".opus", ".aiff", ".mp4", ".mov", ".webm", ".avi", ".mkv", ".m4v",
        ".zip", ".tar", ".gz", ".tgz", ".7z", ".rar", ".bz2", ".xz"],
    },
    scripts: "sans-internet",
    sources: [
      { libelle: { fr: "Guide Join Médicis, capture du 12 novembre 2026", en: "Join Médicis guide (in French), screenshot of 12 November 2026" }, url: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-gemini" },
      { libelle: { fr: "Aide Gemini, lue le 18 décembre 2026", en: "Gemini help, read on 19 December 2026" }, url: { fr: "https://support.google.com/gemini/answer/17094296?hl=fr", en: "https://support.google.com/gemini/answer/17094296?hl=en" } },
    ],
  },
  {
    id: "mistral",
    nom: "Mistral (Vibe)",
    page: "https://chat.mistral.ai/",
    importer: "https://chat.mistral.ai/skills",
    relecture: { page: "https://chat.mistral.ai/chat", parametre: "q" },
    guide: {
      fr: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-mistral",
      en: "https://docs.mistral.ai/getting-started/quickstarts/vibe-work/create-first-skill",
    },
    etapes: {
      fr: [
        "La page Skills de Vibe vient de s'ouvrir. Sinon : onglet « Work », puis « Contexte » et « Skills ».",
        "Clique « Importer » et choisis le ZIP téléchargé.",
        "Si « Importer » n'apparaît pas : « Nouveau skill », puis colle le SKILL.md (bouton « Copier le SKILL.md »). Les fichiers annexes ne suivent pas.",
      ],
      en: [
        "Vibe's Skills page has just opened. Otherwise: the “Work” tab, then “Context” and “Skills”.",
        "Click the import button (“Importer” in the French interface) and choose the downloaded ZIP.",
        "If there is no import button: “New Skill”, paste the SKILL.md (“Copy SKILL.md” button), then “Create Skill”. Supporting files do not follow.",
      ],
    },
    notes: {
      fr: [
        "L'exécution des scripts n'est pas documentée par Mistral.",
        "La documentation de Mistral cite une limite du nombre de fichiers annexes, sans chiffre (lue le 19 décembre 2026).",
      ],
      en: [
        "Mistral does not document script execution.",
        "Mistral's documentation mentions a limit on the number of supporting files, with no figure (read on 19 December 2026).",
      ],
    },
    limites: {},
    scripts: "non-documente",
    sources: [
      { libelle: { fr: "Guide Join Médicis, capture du 12 novembre 2026", en: "Join Médicis guide (in French), screenshot of 12 November 2026" }, url: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-mistral" },
      { libelle: { fr: "Documentation Mistral, lue le 18 décembre 2026", en: "Mistral documentation, read on 19 December 2026" }, url: { fr: "https://docs.mistral.ai/fr/getting-started/quickstarts/vibe-work/create-first-skill", en: "https://docs.mistral.ai/getting-started/quickstarts/vibe-work/create-first-skill" } },
    ],
  },
];

// Guide général et bibliothèque : pages de joinmedicis.com, en français.
export const GUIDE = "https://joinmedicis.com/blog/collections/skills-mcp/installer-skill-ia";
export const BIBLIOTHEQUE = "https://joinmedicis.com/ressources/skills";
// Page de présentation, ouverte une fois à l'installation.
export const PAGE_EXTENSION = "https://joinmedicis.com/ressources/outils/extension-chrome";
// Retours : issues du dépôt de l'extension, ou e-mail de contact du site.
export const RETOURS = "https://github.com/Aleksander-Siebert/skill-to-ai/issues/new/choose";
export const CONTACT = "joinmedicis@gmail.com";

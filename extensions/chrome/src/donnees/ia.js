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
      ],
      en: [
        "If the page does not open: “Plugins” in the sidebar (or claude.ai/plugins), “Add”, then “Upload plugin”. The Skill appears under “Your plugins”.",
        "Older layout: “Customize > Skills”, the “+” button, “+ Create skill”, then “Upload a skill”.",
        "The folder in the ZIP is named after the name field: Claude rejects the ZIP otherwise.",
        "Skills are available on the Free, Pro, Max, Ultra, Team and Enterprise plans (Claude help, read on 19 December 2026).",
      ],
    },
    // Pas de limite publiée (pages d'aide lues le 19 décembre 2026 : « ZIP
    // file exceeds size limits », sans chiffre). Join Médicis a relevé une
    // limite de 200 fichiers en octobre 2026 (ZIP de 205 fichiers du pack
    // SEO, voir claude-ai/build.sh). `seuils` avertit sans bloquer : le ZIP
    // complet reste proposé, avec une version réduite en secours.
    limites: {},
    seuils: { fichiers: 200 },
    scripts: "oui",
    sources: [
      { libelle: { fr: "Page d'import, relevée par Join Médicis le 18 décembre 2026", en: "Import page, noted by Join Médicis on 18 December 2026" }, url: "https://claude.ai/plugins/new/upload" },
      { libelle: { fr: "Guide Join Médicis, capture du 20 novembre 2026", en: "Join Médicis guide (in French), screenshot of 20 November 2026" }, url: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-claude" },
      { libelle: { fr: "Aide Claude, lue le 19 décembre 2026", en: "Claude help, read on 19 December 2026" }, url: "https://support.claude.com/en/articles/12512180-use-skills-in-claude" },
      { libelle: { fr: "Documentation Claude, lue le 18 décembre 2026", en: "Claude documentation, read on 18 December 2026" }, url: "https://claude.com/docs/skills/how-to" },
    ],
  },
  {
    id: "chatgpt",
    nom: "ChatGPT",
    page: "https://chatgpt.com/",
    importer: "https://chatgpt.com/skills",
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

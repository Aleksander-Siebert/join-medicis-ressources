// Où et comment importer un Skill dans chaque IA.
// Sources : les guides Join Médicis (captures datées d'un compte réel, en
// français) et les pages d'aide officielles (souvent en anglais). Les
// interfaces changent vite : quand les deux divergent, l'étape donne le
// chemin vu en capture, puis l'autre chemin. Chaque fiche porte ses dates.

export const VERIFIE_LE = "2026-12-18";

export const IA = [
  {
    id: "claude",
    nom: "Claude",
    page: "https://claude.ai/plugins",
    guide: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-claude",
    etapes: [
      "Dans Claude, ouvre « Plug-ins » dans la barre latérale, puis l'onglet « Skills ».",
      "Clique « Ajouter », puis « Importer un plug-in » (interface anglaise : « Add », puis « Upload plugin »).",
      "Choisis le ZIP téléchargé.",
      "L'exécution de code doit être activée : les Skills en ont besoin.",
    ],
    notes: [
      "Ancienne interface : « Personnaliser », onglet « Skills », bouton « + Ajouter ».",
      "Le dossier du ZIP porte le nom du champ name : Claude refuse le ZIP sinon.",
    ],
    // Observation Join Médicis (claude-ai/build.sh des packs) : claude.ai
    // refuse un ZIP de plus de 200 fichiers. La page d'aide ne donne pas de chiffre.
    limites: { fichiers: 200 },
    scripts: "oui",
    sources: [
      { libelle: "Guide Join Médicis, capture du 20 novembre 2026", url: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-claude" },
      { libelle: "Aide Claude, lue le 18 décembre 2026", url: "https://support.claude.com/en/articles/12512180-use-skills-in-claude" },
      { libelle: "Documentation Claude, lue le 18 décembre 2026", url: "https://claude.com/docs/skills/how-to" },
    ],
  },
  {
    id: "chatgpt",
    nom: "ChatGPT",
    page: "https://chatgpt.com/",
    guide: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-chatgpt",
    etapes: [
      "Dans ChatGPT, ouvre « Personnaliser » dans la barre latérale, puis « Skills ». Selon ton interface, la page peut se trouver dans « Plugins », onglet « Skills ».",
      "Clique « Ajouter », puis « Importer depuis votre ordinateur ».",
      "Choisis le ZIP téléchargé.",
      "ChatGPT analyse le Skill avant de l'activer : il peut le marquer « Needs Review » ou « Blocked ».",
    ],
    notes: [
      "La page d'aide cite les offres Business, Enterprise, Healthcare et Edu ; l'import fonctionne aussi avec Plus (constat Join Médicis du 18 décembre 2026).",
    ],
    limites: {},
    scripts: "oui",
    sources: [
      { libelle: "Guide Join Médicis, capture du 20 novembre 2026", url: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-chatgpt" },
      { libelle: "Aide ChatGPT, lue le 18 décembre 2026", url: "https://help.openai.com/en/articles/20001066" },
    ],
  },
  {
    id: "gemini",
    nom: "Gemini",
    page: "https://gemini.google.com/",
    guide: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-gemini",
    etapes: [
      "Ouvre Gemini dans le navigateur : l'import n'existe que sur le web.",
      "Clique « Personnaliser » dans la barre latérale (sinon « Plus », puis « Personnaliser »), puis l'onglet « Compétences ».",
      "Clique « Créer », puis « Importer », et choisis le ZIP téléchargé.",
    ],
    notes: [
      "Réservé aux comptes de 18 ans et plus.",
      "Les scripts qui ont besoin d'Internet ne fonctionnent pas dans Gemini.",
    ],
    limites: { octets: 100 * 1024 * 1024 },
    scripts: "sans-internet",
    sources: [
      { libelle: "Guide Join Médicis, capture du 12 novembre 2026", url: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-gemini" },
      { libelle: "Aide Gemini, lue le 18 décembre 2026", url: "https://support.google.com/gemini/answer/17094296?hl=fr" },
    ],
  },
  {
    id: "mistral",
    nom: "Mistral (Vibe)",
    page: "https://chat.mistral.ai/",
    guide: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-mistral",
    etapes: [
      "Dans Vibe (chat.mistral.ai), reste dans l'onglet « Work », puis ouvre « Contexte » et « Skills ».",
      "Clique « Importer » et choisis le ZIP téléchargé.",
      "Si « Importer » n'apparaît pas : « Nouveau skill », puis colle le SKILL.md (bouton « Copier le SKILL.md »). Les fichiers annexes ne suivent pas.",
    ],
    notes: [
      "L'exécution des scripts n'est pas documentée par Mistral.",
    ],
    limites: {},
    scripts: "non-documente",
    sources: [
      { libelle: "Guide Join Médicis, capture du 12 novembre 2026", url: "https://joinmedicis.com/blog/collections/skills-mcp/installer-utiliser-skill-mistral" },
      { libelle: "Documentation Mistral, lue le 18 décembre 2026", url: "https://docs.mistral.ai/fr/getting-started/quickstarts/vibe-work/create-first-skill" },
    ],
  },
];

export const GUIDE = "https://joinmedicis.com/blog/collections/skills-mcp/installer-skill-ia";
export const BIBLIOTHEQUE = "https://joinmedicis.com/ressources/skills";

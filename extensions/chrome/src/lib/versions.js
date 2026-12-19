// Un même Skill publié en plusieurs exemplaires, un par outil (.claude/,
// .agents/, .gemini/, .vibe/…), comme pbakaus/impeccable (22 exemplaires,
// commit e27f603) : on les regroupe par nom et on choisit l'exemplaire le
// plus proche de l'IA visée. Les copies de test sont écartées de la liste.
//
// Dossiers par outil relevés dans le README d'impeccable (e27f603) et la
// table des agents de vercel-labs/skills (src/agents/definitions.ts,
// 97dc068), lus le 18 décembre 2026.

import { t } from "./langue.js";

const DOSSIERS_DE_TEST = new Set(["test", "tests", "__tests__", "fixtures", "__fixtures__", "testdata"]);

export const OUTILS = {
  ".claude": "Claude Code",
  ".agents": "format commun", // lu par Codex, Gemini CLI, Mistral Vibe et d'autres
  ".gemini": "Gemini CLI",
  ".vibe": "Mistral Vibe",
  ".codex": "Codex",
  ".cursor": "Cursor",
  ".github": "GitHub Copilot",
  ".agent": "Google Antigravity",
  ".opencode": "OpenCode",
  ".devin": "Devin",
  ".kiro": "Kiro",
  ".trae": "Trae",
  ".qoder": "Qoder",
  ".windsurf": "Windsurf",
};

// Ordre de préférence par IA : l'exemplaire de l'outil du même éditeur,
// puis le format commun, puis le dossier ordinaire du dépôt ("").
const PREFERENCES = {
  claude: [".claude", "", ".agents"],
  "claude-code": [".claude", "", ".agents"],
  chatgpt: [".agents", ".codex", ""],
  gemini: [".gemini", ".agents", ""],
  mistral: [".vibe", ".agents", ""],
};

export function estCopieDeTest(dossier) {
  return dossier.split("/").some((s) => DOSSIERS_DE_TEST.has(s.toLowerCase()));
}

/** Premier dossier caché du chemin (« .claude »), ou "" pour un dossier ordinaire. */
export function outilDe(dossier) {
  return dossier.split("/").find((s) => s.startsWith(".")) || "";
}

/** Libellé lisible de l'outil visé par un exemplaire. */
export function libelleOutil(dossier) {
  const o = outilDe(dossier);
  if (!o) return "";
  if (o === ".agents") return t("outil.commun");
  return OUTILS[o] || t("outil.inconnu", o);
}

/**
 * Regroupe les Skills par nom. Les sommaires de pack restent seuls (ils
 * portent tous le nom de dossier « claude-ai »).
 * @returns {{groupes: {cle: string, nom: string, exemplaires: object[]}[], tests: number}}
 */
export function grouper(skills) {
  const horsTests = skills.filter((s) => !estCopieDeTest(s.dossier));
  const base = horsTests.length ? horsTests : skills;
  const groupes = new Map();
  for (const s of base) {
    const cle = s.routeur ? `routeur:${s.dossier}` : s.nom.toLowerCase();
    if (!groupes.has(cle)) groupes.set(cle, { cle, nom: s.nom, exemplaires: [] });
    groupes.get(cle).exemplaires.push(s);
  }
  return { groupes: [...groupes.values()], tests: skills.length - base.length };
}

/** Exemplaire le plus adapté à une IA (identifiant de src/donnees/ia.js). */
export function meilleur(exemplaires, ia) {
  const pref = PREFERENCES[ia] || ["", ".agents"];
  const rang = (s) => {
    const i = pref.indexOf(outilDe(s.dossier));
    if (i !== -1) return i;
    return pref.length + (outilDe(s.dossier) ? 1 : 0);
  };
  return [...exemplaires].sort((a, b) =>
    rang(a) - rang(b) || a.dossier.length - b.dossier.length || a.dossier.localeCompare(b.dossier))[0];
}

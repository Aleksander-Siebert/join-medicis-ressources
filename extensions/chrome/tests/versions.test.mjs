// Variantes d'un même Skill (une par outil). Arbre relevé dans
// pbakaus/impeccable au commit e27f603 (18 décembre 2026) : chemins des
// 26 SKILL.md seulement, aucun contenu.

import { test } from "node:test";
import assert from "node:assert/strict";
import { decouvrir } from "../src/lib/decouvrir.js";
import { grouper, meilleur, libelleOutil, estCopieDeTest, outilDe } from "../src/lib/versions.js";

const DOSSIERS_IMPECCABLE = [
  ".agent", ".agents", ".claude", ".cursor", ".devin", ".dsh", ".gemini", ".github", ".hermes", ".kiro",
  ".omp", ".opencode", ".pi", ".qoder", ".rovodev", ".trae-cn", ".trae", ".veto", ".vibe",
].map((d) => `${d}/skills/impeccable`).concat([
  "cursor-plugin/skills/impeccable",
  "plugin/skills/impeccable",
  "workspace/custom-skills/impeccable",
  "tests/oracle/workspaces/ctx-pin/.agents/skills/impeccable",
  "tests/oracle/workspaces/ctx-pin/.claude/skills/audit",
  "tests/oracle/workspaces/ctx-pin/.claude/skills/impeccable",
  "tests/oracle/workspaces/ctx-pin/.cursor/skills/impeccable",
]);

function arbre(dossiers) {
  return dossiers.flatMap((d) => [
    { path: `${d}/SKILL.md`, type: "blob", mode: "100644", size: 10 },
    { path: `${d}/reference/guide.md`, type: "blob", mode: "100644", size: 10 },
  ]);
}

test("impeccable : 26 SKILL.md, un seul Skill de 22 variantes, 4 copies de test écartées", () => {
  const skills = decouvrir(arbre(DOSSIERS_IMPECCABLE), "impeccable");
  assert.equal(skills.length, 26);
  const { groupes, tests } = grouper(skills);
  assert.equal(tests, 4);
  assert.equal(groupes.length, 1);
  assert.equal(groupes[0].nom, "impeccable");
  assert.equal(groupes[0].exemplaires.length, 22);
});

test("meilleur : la variante de l'outil du même éditeur, puis le format commun", () => {
  const { groupes } = grouper(decouvrir(arbre(DOSSIERS_IMPECCABLE), "impeccable"));
  const ex = groupes[0].exemplaires;
  assert.equal(meilleur(ex, "claude").dossier, ".claude/skills/impeccable");
  assert.equal(meilleur(ex, "chatgpt").dossier, ".agents/skills/impeccable");
  assert.equal(meilleur(ex, "gemini").dossier, ".gemini/skills/impeccable");
  assert.equal(meilleur(ex, "mistral").dossier, ".vibe/skills/impeccable");
  // IA inconnue : le dossier ordinaire le plus court.
  assert.equal(meilleur(ex, "autre").dossier, "plugin/skills/impeccable");
  // Sans variante de l'éditeur : le format commun.
  const sansGemini = ex.filter((s) => !s.dossier.startsWith(".gemini/"));
  assert.equal(meilleur(sansGemini, "gemini").dossier, ".agents/skills/impeccable");
  // Sans dossier caché du tout : le dossier ordinaire.
  const ordinaires = ex.filter((s) => !outilDe(s.dossier));
  assert.equal(meilleur(ordinaires, "claude").dossier, "plugin/skills/impeccable");
});

test("grouper : un Skill unique reste seul, des Skills différents restent séparés", () => {
  const skills = decouvrir(arbre(["skills/pdf", "skills/docx", "skills/xlsx"]), "skills");
  const { groupes, tests } = grouper(skills);
  assert.equal(tests, 0);
  assert.deepEqual(groupes.map((g) => g.exemplaires.length), [1, 1, 1]);
});

test("grouper : les sommaires de pack (claude-ai) ne sont jamais fusionnés", () => {
  const entrees = [
    ...arbre(["plugins/seo/claude-ai", "plugins/geo/claude-ai", "plugins/seo/skills/seo-write"]),
    { path: "plugins/seo/.claude-plugin/plugin.json", type: "blob", size: 2 },
    { path: "plugins/geo/.claude-plugin/plugin.json", type: "blob", size: 2 },
  ];
  const { groupes } = grouper(decouvrir(entrees, "r"));
  assert.equal(groupes.length, 3);
});

test("grouper : un dépôt dont tous les Skills sont en dossier de test les montre quand même", () => {
  const { groupes, tests } = grouper(decouvrir(arbre(["tests/fixtures/demo"]), "r"));
  assert.equal(groupes.length, 1);
  assert.equal(tests, 0);
});

test("libellés des outils et copies de test", () => {
  assert.equal(libelleOutil(".claude/skills/x"), "Claude Code");
  assert.equal(libelleOutil(".vibe/skills/x"), "Mistral Vibe");
  assert.equal(libelleOutil(".hermes/skills/x"), "outil « .hermes »");
  assert.equal(libelleOutil("skills/x"), "");
  assert.equal(estCopieDeTest("tests/oracle/x"), true);
  assert.equal(estCopieDeTest("src/__fixtures__/x"), true);
  assert.equal(estCopieDeTest("skills/testeur-seo"), false);
});

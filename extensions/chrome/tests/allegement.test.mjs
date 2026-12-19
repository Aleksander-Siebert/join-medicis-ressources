import { test } from "node:test";
import assert from "node:assert/strict";
import { alleger, citations } from "../src/lib/allegement.js";
import { decouvrir } from "../src/lib/decouvrir.js";
import { preparer } from "../src/lib/paquet.js";
import { creerGitHub } from "../src/lib/github.js";
import { fauxGitHub } from "./faux-github.mjs";

const SKILL = [
  "---", "name: gros-depot", "description: Skill à la racine d'un gros dépôt.", "---", "",
  "Lis `references/guide.md`, puis lance [le script](scripts/run.py).",
  "Les gabarits sont dans `gabarits/` et l'exemple dans docs/exemple.md.",
  "Voir aussi https://example.com/docs et #ancre.",
].join("\n");

test("citations : liens, code en ligne et chemins nus ; pas les adresses web", () => {
  const c = citations(SKILL);
  for (const attendu of ["references/guide.md", "scripts/run.py", "gabarits", "docs/exemple.md"]) assert.ok(c.has(attendu), attendu);
  assert.ok(![...c].some((x) => x.includes("example.com")));
});

test("alleger : garde le Skill, ses dossiers, la licence et ce qu'il cite", () => {
  const fichiers = [
    "SKILL.md", "LICENSE", "README.md", "package.json",
    "scripts/run.py", "references/guide.md", "assets/logo.png",
    "gabarits/a.md", "docs/exemple.md", "docs/autre.md",
    ...Array.from({ length: 50 }, (_, i) => `tests/t${i}.py`),
    ...Array.from({ length: 30 }, (_, i) => `src/m${i}.ts`),
  ].map((path) => ({ path, size: 10 }));
  const { garde, parDossier } = alleger(fichiers, SKILL);
  assert.deepEqual(garde.map((f) => f.path).sort(), [
    "LICENSE", "SKILL.md", "assets/logo.png", "docs/exemple.md", "gabarits/a.md", "references/guide.md", "scripts/run.py",
  ]);
  assert.deepEqual(parDossier.slice(0, 2), [{ dossier: "tests/", fichiers: 50 }, { dossier: "src/", fichiers: 30 }]);
});

test("alleger : un chemin cité avec un préfixe d'outil (.claude/skills/x/scripts/…) garde le fichier", () => {
  const { garde } = alleger([{ path: "outils/run.sh", size: 1 }, { path: "autre.sh", size: 1 }], "Lance `.claude/skills/x/outils/run.sh`.");
  assert.deepEqual(garde.map((f) => f.path), ["outils/run.sh"]);
});

test("preparer : Skill à la racine d'un dépôt de 400 fichiers, version allégée", async () => {
  const fichiers = { "SKILL.md": SKILL, "LICENSE": "MIT", "scripts/run.py": "print(1)\n", "references/guide.md": "# Guide\n", "gabarits/a.md": "x", "docs/exemple.md": "y" };
  for (let i = 0; i < 400; i += 1) fichiers[`tests/t${i}.py`] = "assert True\n";
  const { http, appels } = fauxGitHub({ owner: "o", repo: "gros-depot", brancheParDefaut: "main", branches: { main: "a".repeat(40) }, fichiers });
  const github = creerGitHub({ http });
  const [skill] = decouvrir((await github.arbre("o", "gros-depot", "a".repeat(40))).entrees, "gros-depot");
  const r = await preparer({ github, adresse: { owner: "o", repo: "gros-depot" }, sha: "a".repeat(40), skill });
  assert.equal(r.ok, true);
  assert.equal(r.allegement.avant, 406);
  assert.equal(r.allegement.apres, 6);
  assert.deepEqual(r.allegement.parDossier, [{ dossier: "tests/", fichiers: 400 }]);
  assert.equal(r.paquet.fichiers, 6);
  // Le SKILL.md n'est téléchargé qu'une fois ; aucun fichier de test.
  const bruts = appels.filter((u) => u.includes("raw.githubusercontent.com"));
  assert.equal(bruts.filter((u) => u.endsWith("/SKILL.md")).length, 1);
  assert.ok(!bruts.some((u) => u.includes("/tests/")));
});

test("preparer : un Skill de taille normale n'est pas allégé", async () => {
  const { http } = fauxGitHub({ owner: "o", repo: "r", brancheParDefaut: "main", branches: { main: "b".repeat(40) },
    fichiers: { "skills/petit/SKILL.md": "---\nname: petit\ndescription: Petit.\n---\n", "skills/petit/notes/a.md": "a" } });
  const github = creerGitHub({ http });
  const [skill] = decouvrir((await github.arbre("o", "r", "b".repeat(40))).entrees, "r");
  const r = await preparer({ github, adresse: { owner: "o", repo: "r" }, sha: "b".repeat(40), skill });
  assert.equal(r.allegement, null);
  assert.equal(r.paquet.fichiers, 2);
});

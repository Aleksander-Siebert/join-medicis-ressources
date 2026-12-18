import { test } from "node:test";
import assert from "node:assert/strict";
import { trouverRelu } from "../src/lib/relus.js";
import { RELUS } from "../src/donnees/relus.js";

const SHA = "f624f37a8c650b9cc550253104925efe4c8de246";
const liste = [
  { depot: "Aleksander-Siebert/join-medicis-ressources", dossier: "plugins/seo-skills", joinMedicis: true, fiche: "https://joinmedicis.com/ressources/skills/seo-skills" },
  { depot: "Leonxlnx/taste-skill", dossier: "skills/taste-skill", commit: SHA, verifieLe: "2026-10-16", fiche: "https://joinmedicis.com/ressources/skills/taste-skill" },
  { depot: "l3mpire/claude-skills", dossier: "", commit: "f3a97ea", verifieLe: "2026-11-13", fiche: "https://joinmedicis.com/ressources/skills/lemlist-skills" },
];

test("relus : Skill d'un pack Join Médicis, avec fiche", () => {
  const r = trouverRelu({ owner: "aleksander-siebert", repo: "join-medicis-ressources", dossier: "plugins/seo-skills/skills/seo-write", sha: "abc" }, liste);
  assert.equal(r.joinMedicis, true);
  assert.equal(r.fiche, "https://joinmedicis.com/ressources/skills/seo-skills");
  assert.equal(r.memeVersion, true);
});

test("relus : pack Join Médicis sans fiche (en construction)", () => {
  const r = trouverRelu({ owner: "Aleksander-Siebert", repo: "join-medicis-ressources", dossier: "plugins/fondation-skills/skills/fondation-entreprise", sha: "abc" }, liste);
  assert.equal(r.joinMedicis, true);
  assert.equal(r.fiche, null);
  // Hors plugins/ : pas un Skill publié.
  assert.equal(trouverRelu({ owner: "Aleksander-Siebert", repo: "join-medicis-ressources", dossier: "recherche/x", sha: "abc" }, liste), null);
});

test("relus : Skill externe, même commit ou autre version", () => {
  const meme = trouverRelu({ owner: "Leonxlnx", repo: "taste-skill", dossier: "skills/taste-skill", sha: SHA }, liste);
  assert.equal(meme.joinMedicis, false);
  assert.equal(meme.memeVersion, true);
  const autre = trouverRelu({ owner: "Leonxlnx", repo: "taste-skill", dossier: "skills/taste-skill", sha: "0".repeat(40) }, liste);
  assert.equal(autre.memeVersion, false);
  assert.equal(autre.commit, SHA);
  // Commit court (7 caractères) : comparé au début de l'empreinte.
  assert.equal(trouverRelu({ owner: "l3mpire", repo: "claude-skills", dossier: "skills/x", sha: "f3a97ea1234" }, liste).memeVersion, true);
});

test("relus : autre dossier ou autre dépôt, pas de badge", () => {
  assert.equal(trouverRelu({ owner: "Leonxlnx", repo: "taste-skill", dossier: "skills/autre", sha: SHA }, liste), null);
  assert.equal(trouverRelu({ owner: "inconnu", repo: "skills", dossier: "skills/x", sha: SHA }, liste), null);
});

test("relus : la liste livrée est bien formée", () => {
  assert.ok(RELUS.length > 0);
  for (const r of RELUS) {
    assert.match(r.depot, /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/, r.depot);
    assert.equal(typeof r.dossier, "string");
    if (r.fiche !== null) assert.match(r.fiche, /^https:\/\/joinmedicis\.com\/ressources\/skills\/[a-z0-9-]+$/, r.fiche);
    if (!r.joinMedicis) assert.match(r.commit, /^[0-9a-f]{7,40}$/, r.depot);
  }
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { filtrerPourIA } from "../src/lib/formats.js";
import { zipPourIA, preparer } from "../src/lib/paquet.js";
import { verifierPourIA } from "../src/lib/valider.js";
import { decouvrir } from "../src/lib/decouvrir.js";
import { creerGitHub } from "../src/lib/github.js";
import { IA } from "../src/donnees/ia.js";
import { fauxGitHub } from "./faux-github.mjs";

const gemini = IA.find((x) => x.id === "gemini");
const claude = IA.find((x) => x.id === "claude");
const OGG = new Uint8Array([0x4f, 0x67, 0x67, 0x53, 0, 1, 2]);
const TTF = new Uint8Array([0, 1, 0, 0, 0, 0x10]);

function depotBrag() {
  const fichiers = { "skills/son/SKILL.md": "---\nname: son\ndescription: Vidéos avec musique.\n---\n", "skills/son/references/a.md": "a", "skills/son/uv.lock": "version = 1\n", "skills/son/fonts/titre.ttf": TTF };
  for (let i = 0; i < 5; i += 1) fichiers[`skills/son/music/m${i}.ogg`] = OGG;
  return fauxGitHub({ owner: "o", repo: "r", brancheParDefaut: "main", branches: { main: "c".repeat(40) }, fichiers });
}

test("formats : Gemini garde le texte et les types acceptés, retire sons et binaires inconnus", () => {
  const liste = [
    { chemin: "SKILL.md", taille: 1, texte: true },
    { chemin: "references/a.md", taille: 1, texte: true },
    { chemin: "uv.lock", taille: 1, texte: true },
    { chemin: "LICENSE", taille: 1, texte: true },
    { chemin: "scripts/run.ts", taille: 1, texte: true },
    { chemin: "music/m.ogg", taille: 1, texte: false },
    { chemin: "fonts/titre.ttf", taille: 1, texte: false },
    { chemin: "img/logo.png", taille: 1, texte: false },
  ];
  const { garde, ecartes } = filtrerPourIA(liste, gemini);
  assert.deepEqual(garde.map((x) => x.chemin), ["SKILL.md", "references/a.md", "uv.lock", "LICENSE", "img/logo.png"]);
  assert.deepEqual(ecartes.map((x) => x.chemin), ["scripts/run.ts", "music/m.ogg", "fonts/titre.ttf"]);
  // Claude ne publie pas de liste : tout passe.
  assert.equal(filtrerPourIA(liste, claude).ecartes.length, 0);
});

test("formats : un Skill avec des sons, ZIP propre à Gemini et constat clair", async () => {
  const { http } = depotBrag();
  const github = creerGitHub({ http });
  const [skill] = decouvrir((await github.arbre("o", "r", "c".repeat(40))).entrees, "r");
  const r = await preparer({ github, adresse: { owner: "o", repo: "r" }, sha: "c".repeat(40), skill });
  assert.equal(r.paquet.fichiers, 9);
  const constats = verifierPourIA(r.paquet, gemini);
  const types = constats.find((c) => c.code === "types-refuses");
  assert.match(types.message, /Gemini n'accepte pas 6 fichiers de ce Skill \(5 \.ogg, 1 \.ttf\)/);
  const z = await zipPourIA(r, gemini);
  assert.equal(z.fichiers, 3);
  assert.notEqual(z.empreinte, r.empreinte);
  const zc = await zipPourIA(r, claude);
  assert.equal(zc.zip, r.zip);
});

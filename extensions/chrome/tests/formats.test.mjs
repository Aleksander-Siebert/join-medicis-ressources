import { test } from "node:test";
import assert from "node:assert/strict";
import { filtrerPourIA, reduire } from "../src/lib/formats.js";
import { zipPourIA, preparer, fichiersPourIA } from "../src/lib/paquet.js";
import { lireZip } from "./zip-lecture.mjs";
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

// --- Claude : seuil constaté (non publié), ZIP complet et version réduite ---

test("reduire : retire en entier les dossiers de fichiers non texte les plus fournis", () => {
  const liste = [{ chemin: "SKILL.md", taille: 1, texte: true }, { chemin: "references/a.md", taille: 1, texte: true }];
  for (let i = 0; i < 8; i += 1) liste.push({ chemin: `assets/sfx/s${i}.mp3`, taille: 1, texte: false });
  for (let i = 0; i < 2; i += 1) liste.push({ chemin: `assets/music/m${i}.mp3`, taille: 1, texte: false });
  liste.push({ chemin: "assets/logo.png", taille: 1, texte: false });
  liste.push({ chemin: "assets/sfx/s8.mp3", taille: 1, texte: true }); // son sans octet nul : média par son extension
  const r = reduire(liste, 6);
  assert.equal(r.suffit, true);
  assert.deepEqual(r.parDossier, [{ dossier: "assets/sfx/", fichiers: 9 }]);
  assert.deepEqual(r.garde.map((x) => x.chemin), ["SKILL.md", "references/a.md", "assets/music/m0.mp3", "assets/music/m1.mp3", "assets/logo.png"]);
  // Sous le seuil : rien ne change.
  assert.equal(reduire(liste, 20).ecartes.length, 0);
  // Trop de texte : la réduction ne suffit pas, elle le dit.
  const texte = Array.from({ length: 10 }, (_, i) => ({ chemin: `references/r${i}.md`, taille: 1, texte: true }));
  assert.equal(reduire(texte, 5).suffit, false);
});

function depotGros() {
  const fichiers = { "skills/video/SKILL.md": "---\nname: video\ndescription: Vidéos avec effets sonores.\n---\n", "skills/video/references/styles.md": "styles", "skills/video/scripts/rendu.py": "print('ok')\n" };
  for (let i = 0; i < 205; i += 1) fichiers[`skills/video/assets/sfx/s${i}.ogg`] = OGG;
  for (let i = 0; i < 3; i += 1) fichiers[`skills/video/assets/music/m${i}.ogg`] = OGG;
  return fauxGitHub({ owner: "o", repo: "r", brancheParDefaut: "main", branches: { main: "d".repeat(40) }, fichiers });
}

test("Claude : au-delà de 200 fichiers, ZIP réduit d'office ; Claude Code reçoit le Skill complet", async () => {
  const { http } = depotGros();
  const github = creerGitHub({ http });
  const [skill] = decouvrir((await github.arbre("o", "r", "d".repeat(40))).entrees, "r");
  const r = await preparer({ github, adresse: { owner: "o", repo: "r" }, sha: "d".repeat(40), skill });
  assert.equal(r.ok, true);
  assert.equal(r.paquet.fichiers, 211);
  assert.equal(r.allegement, null); // tout fait partie du Skill : rien à alléger
  const constats = verifierPourIA(r.paquet, claude);
  assert.deepEqual(constats.map((c) => [c.niveau, c.code]), [["attention", "version-reduite"]]);
  assert.match(constats[0].message, /^Claude refuse plus de 200 fichiers : son ZIP retire assets\/sfx\/ \(205\) et garde 6 fichiers\..*choisis Claude Code\.$/);
  // ZIP pour Claude : sans assets/sfx/, le reste intact.
  const { reduction } = fichiersPourIA(r, claude);
  assert.deepEqual(reduction.parDossier, [{ dossier: "assets/sfx/", fichiers: 205 }]);
  const z = await zipPourIA(r, claude);
  assert.equal(z.fichiers, 6);
  const noms = lireZip(z.zip).map((e) => e.nom).sort();
  assert.deepEqual(noms, ["video/SKILL.md", "video/assets/music/m0.ogg", "video/assets/music/m1.ogg", "video/assets/music/m2.ogg", "video/references/styles.md", "video/scripts/rendu.py"]);
  // Claude Code et ChatGPT : pas de limite de fichiers, le Skill complet.
  const claudeCode = IA.find((x) => x.id === "claude-code");
  assert.deepEqual(verifierPourIA(r.paquet, claudeCode), []);
  assert.equal((await zipPourIA(r, claudeCode)).zip, r.zip);
  assert.equal(fichiersPourIA(r, IA.find((x) => x.id === "chatgpt")).reduction, null);
});

test("Claude : trop de fichiers texte pour réduire, refus qui renvoie à Claude Code", () => {
  const textes = Array.from({ length: 250 }, (_, i) => ({ chemin: i ? `references/r${i}.md` : "SKILL.md", taille: 1, texte: true }));
  const [c] = verifierPourIA({ octets: 1, fichiers: 250, scripts: 0, scriptsReseau: 0, liste: textes }, claude);
  assert.deepEqual([c.niveau, c.code], ["bloquant", "nombre-fichiers"]);
  assert.match(c.message, /ne peut pas être réduit assez.*Choisis Claude Code/);
  // Sans liste de fichiers, rien ne permet de réduire : refus aussi.
  assert.equal(verifierPourIA({ octets: 1, fichiers: 250, scripts: 0, scriptsReseau: 0 }, claude)[0].code, "nombre-fichiers");
});

test("téléchargement : plusieurs fichiers à la fois, ordre d'origine gardé", async () => {
  const { http } = depotGros();
  let enCours = 0;
  let pic = 0;
  const lent = async (url) => {
    if (!url.includes("raw.githubusercontent.com")) return http(url);
    enCours += 1;
    pic = Math.max(pic, enCours);
    await new Promise((r) => setTimeout(r, 2));
    enCours -= 1;
    return http(url);
  };
  const github = creerGitHub({ http: lent });
  const [skill] = decouvrir((await github.arbre("o", "r", "d".repeat(40))).entrees, "r");
  const vus = [];
  const r = await preparer({ github, adresse: { owner: "o", repo: "r" }, sha: "d".repeat(40), skill, progression: (fait) => vus.push(fait) });
  assert.ok(pic > 1 && pic <= 6, `pic de ${pic} requêtes simultanées`);
  assert.deepEqual(vus, Array.from({ length: 211 }, (_, i) => i + 1));
  const attendus = skill.fichiers.map((f) => f.path.slice("skills/video/".length)).sort((a, b) => (a === "SKILL.md" ? -1 : b === "SKILL.md" ? 1 : a.localeCompare(b)));
  assert.deepEqual(r.entrees.map((e) => e.chemin), attendus);
});

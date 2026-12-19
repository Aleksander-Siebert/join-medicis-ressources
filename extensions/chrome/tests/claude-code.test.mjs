// Installation dans Claude Code : la commande copiée par le panneau est
// exécutée pour de vrai (bash, dossier personnel temporaire), avec les
// noms que Chrome donne à un fichier déjà présent (« (1) »).

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { commande, demande, nomFichier, systeme } from "../src/lib/claude-code.js";
import { creerZip } from "../src/lib/zip.js";
import { choisirLangue } from "../src/lib/langue.js";

const SHA = "3f9c2a7e1b8d4c6f0a5e9b2d7c1f8a4e6b3d0c9f";
const enc = new TextEncoder();
const zipDe = (texte) => creerZip([
  { chemin: "brag/SKILL.md", octets: enc.encode(`---\nname: brag\ndescription: ${texte}\n---\n`) },
  { chemin: "brag/assets/sfx/a.ogg", octets: new Uint8Array([0x4f, 0x67, 0x67, 0x53, 0]) },
]);

test("Claude Code : nom du ZIP, système, commande refusée pour un nom douteux", () => {
  assert.equal(nomFichier("brag", SHA), "brag-3f9c2a7.zip");
  assert.equal(systeme("Win32"), "windows");
  assert.equal(systeme("Windows"), "windows");
  assert.equal(systeme("MacIntel"), "unix");
  assert.equal(systeme("Linux x86_64"), "unix");
  assert.throws(() => commande({ nom: "../x", sha: SHA, systeme: "unix" }), /invalide/);
  assert.throws(() => commande({ nom: "a; rm -rf ~", sha: SHA, systeme: "unix" }), /invalide/);
  const ps = commande({ nom: "brag", sha: SHA, systeme: "windows" });
  assert.match(ps, /Get-ChildItem "\$HOME\\Downloads\\brag-3f9c2a7\*\.zip"/);
  assert.match(ps, /Expand-Archive -Force -Path \$f\.FullName -DestinationPath "\$HOME\\\.claude\\skills"/);
});

test("Claude Code : la commande installe le ZIP le plus récent, remplace l'ancienne version", { skip: !existsSync("/bin/bash") }, async () => {
  const maison = mkdtempSync(join(tmpdir(), "maison-"));
  try {
    mkdirSync(join(maison, "Downloads"));
    // Ancienne version installée, avec un fichier qui n'existe plus.
    mkdirSync(join(maison, ".claude/skills/brag"), { recursive: true });
    writeFileSync(join(maison, ".claude/skills/brag/ancien.md"), "x");
    // Deux téléchargements du même commit : Chrome nomme le second « (1) ».
    writeFileSync(join(maison, "Downloads/brag-3f9c2a7.zip"), await zipDe("v1"));
    writeFileSync(join(maison, "Downloads/brag-3f9c2a7 (1).zip"), await zipDe("v2"));
    utimesSync(join(maison, "Downloads/brag-3f9c2a7.zip"), new Date(2026, 0, 1), new Date(2026, 0, 1));
    const sortie = execFileSync("/bin/bash", ["-c", commande({ nom: "brag", sha: SHA, systeme: "unix" })], { env: { ...process.env, HOME: maison } }).toString();
    assert.match(sortie, /Skill installé : .*\.claude\/skills\/brag/);
    assert.match(readFileSync(join(maison, ".claude/skills/brag/SKILL.md"), "utf8"), /description: v2/);
    assert.ok(existsSync(join(maison, ".claude/skills/brag/assets/sfx/a.ogg")));
    assert.ok(!existsSync(join(maison, ".claude/skills/brag/ancien.md")));
    // ZIP absent : rien n'est effacé.
    const rien = execFileSync("/bin/bash", ["-c", commande({ nom: "autre", sha: SHA, systeme: "unix" })], { env: { ...process.env, HOME: maison } }).toString();
    assert.match(rien, /ZIP introuvable dans/);
    assert.ok(existsSync(join(maison, ".claude/skills/brag/SKILL.md")));
  } finally {
    rmSync(maison, { recursive: true, force: true });
  }
});

test("Claude Code : demande à coller, dans la langue de l'interface", () => {
  const fr = demande({ nom: "brag", sha: SHA, source: "github.com/o/r/skills/brag" });
  assert.match(fr, /^Installe le Skill « brag » dans Claude Code : prends le fichier brag-3f9c2a7\*\.zip le plus récent/);
  assert.match(fr, /~\/\.claude\/skills\/brag\/SKILL\.md/);
  try {
    choisirLangue("en");
    assert.match(demande({ nom: "brag", sha: SHA, source: "github.com/o/r" }), /^Install the “brag” Skill in Claude Code/);
    assert.match(commande({ nom: "brag", sha: SHA, systeme: "unix" }), /Skill installed:/);
  } finally {
    choisirLangue("fr");
  }
});

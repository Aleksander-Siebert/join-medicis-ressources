import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { listerPaquet, construirePaquet } from "../outils/paquet.mjs";
import { lireZip } from "./zip-lecture.mjs";

test("paquet du Store : ce que l'extension charge et ses licences, rien d'autre", () => {
  const { chemins, manifeste } = listerPaquet();
  assert.ok(chemins.includes("manifest.json"));
  assert.ok(chemins.includes("_locales/fr/messages.json") && chemins.includes("_locales/en/messages.json"));
  assert.ok(chemins.includes("src/panneau.html") && chemins.includes("src/lib/langue.js"));
  assert.ok(chemins.includes("src/polices/OFL.txt") && chemins.includes("src/logos/LICENSE-lobe-icons.txt"));
  assert.ok(chemins.includes("LICENSE") && chemins.includes("CREDITS.md"));
  for (const c of chemins) {
    assert.doesNotMatch(c, /^(tests|outils|dist)\/|^package\.json$|^README\.md$|^STORE_LISTING\.md$|(^|\/)\./, c);
  }
  assert.match(manifeste.version, /^\d+\.\d+\.\d+$/);
});

test("paquet du Store : ZIP déterministe, manifest à la racine", async () => {
  const sortie = mkdtempSync(join(tmpdir(), "paquet-"));
  try {
    const a = await construirePaquet({ sortie });
    const b = await construirePaquet({ sortie });
    assert.equal(a.sha256, b.sha256);
    const entrees = lireZip(new Uint8Array(readFileSync(a.fichier)));
    assert.equal(entrees.length, a.fichiers);
    assert.ok(entrees.some((e) => e.nom === "manifest.json"));
    assert.ok(entrees.every((e) => !e.nom.startsWith("extensions/")));
    assert.match(a.fichier, new RegExp(`installer-un-skill-${a.version.replace(/\./g, "\\.")}\\.zip$`));
  } finally {
    rmSync(sortie, { recursive: true, force: true });
  }
});

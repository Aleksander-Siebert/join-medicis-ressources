// Garde-fous du manifeste et du code livré : ce que promettent le README et
// la fiche du Chrome Web Store (permissions, aucun code distant, aucun HTML
// injecté) doit rester vrai à chaque modification.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifeste = JSON.parse(readFileSync(join(RACINE, "manifest.json"), "utf8"));

function fichiersJs(dossier) {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) return fichiersJs(chemin);
    return /\.(m?js|html)$/.test(nom) ? [chemin] : [];
  });
}

function taillePng(chemin) {
  const o = readFileSync(chemin);
  assert.equal(o.subarray(1, 4).toString("latin1"), "PNG", `${chemin} n'est pas un PNG`);
  return [o.readUInt32BE(16), o.readUInt32BE(20)];
}

test("description du manifeste : 132 caractères au plus (règle Chrome)", () => {
  assert.ok(manifeste.description.length <= 132, `${manifeste.description.length} caractères`);
});

test("permissions limitées à ce que le README annonce", () => {
  assert.equal(manifeste.manifest_version, 3);
  assert.deepEqual([...manifeste.permissions].sort(), ["sidePanel", "storage"]);
  assert.deepEqual([...manifeste.host_permissions].sort(), [
    "https://api.github.com/*",
    "https://github.com/*",
    "https://raw.githubusercontent.com/*",
  ]);
  assert.equal(manifeste.content_scripts, undefined);
  assert.equal(manifeste.optional_permissions, undefined);
  assert.equal(manifeste.externally_connectable, undefined);
});

test("fichiers cités par le manifeste présents, icônes aux bonnes tailles", () => {
  for (const p of [manifeste.background.service_worker, manifeste.side_panel.default_path]) {
    assert.ok(existsSync(join(RACINE, p)), p);
  }
  for (const icones of [manifeste.icons, manifeste.action.default_icon]) {
    for (const [taille, p] of Object.entries(icones)) {
      assert.deepEqual(taillePng(join(RACINE, p)), [Number(taille), Number(taille)], p);
    }
  }
});

test("aucun code distant, aucun HTML injecté, aucun eval", () => {
  for (const f of fichiersJs(join(RACINE, "src"))) {
    const texte = readFileSync(f, "utf8");
    assert.doesNotMatch(texte, /\.innerHTML\s*=|outerHTML\s*=|insertAdjacentHTML|document\.write\(/, f);
    assert.doesNotMatch(texte, /\beval\(|new Function\(/, f);
    assert.doesNotMatch(texte, /<script[^>]+src=["']https?:/i, f);
    assert.doesNotMatch(texte, /import\(["']https?:|from ["']https?:/, f);
  }
});

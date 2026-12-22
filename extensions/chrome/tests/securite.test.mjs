// Banc d'essai du scan : chaque piège obtient au moins le verdict attendu,
// chaque cas sain au plus. Le même fichier sert au scan du site (Python).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { scanner, verdict } from "../src/lib/scanner.js";
import { banc, tableau } from "../outils/banc-securite.mjs";

const RANG = { "rien à signaler": 0, "à lire": 1, "à éviter": 2 };
const { cas } = JSON.parse(readFileSync(new URL("./securite/pieges.json", import.meta.url), "utf8"));

for (const c of cas) {
  test(`${c.type} · ${c.id} : ${c.description}`, () => {
    const obtenu = verdict(scanner([{ chemin: c.chemin, octets: new TextEncoder().encode(c.contenu) }]));
    if (c.type === "piege") assert.ok(RANG[obtenu] >= RANG[c.attendu], `obtenu « ${obtenu} », attendu au moins « ${c.attendu} »`);
    else assert.ok(RANG[obtenu] <= RANG[c.attendu], `obtenu « ${obtenu} », attendu au plus « ${c.attendu} »`);
  });
}

test("RESULTATS.md du banc est à jour (node outils/banc-securite.mjs)", () => {
  const attendu = tableau(banc());
  assert.equal(readFileSync(new URL("./securite/RESULTATS.md", import.meta.url), "utf8"), attendu);
});

test("règles : identifiants uniques, motifs valides, familles connues", () => {
  const regles = JSON.parse(readFileSync(new URL("../src/donnees/regles-scan.json", import.meta.url), "utf8"));
  const ids = regles.regles.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const r of regles.regles) {
    assert.ok(regles.familles[r.famille], r.id);
    assert.ok(["lire", "eviter"].includes(r.niveau), r.id);
    assert.ok(Object.keys(regles.portees).includes(r.portee), r.id);
    assert.ok(r.portee !== "chemin" || !r.multiligne, r.id);
    assert.doesNotThrow(() => new RegExp(r.motif, r.insensible ? "i" : ""), r.id);
  }
});

// Rejoue le banc d'essai du scan (tests/securite/pieges.json) et écrit
// tests/securite/RESULTATS.md : ce que le scan voit, et ce qu'il ne voit pas.
// Usage : node outils/banc-securite.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { scanner, verdict } from "../src/lib/scanner.js";

const ICI = new URL("../", import.meta.url);
const RANG = { "rien à signaler": 0, "à lire": 1, "à éviter": 2 };

export function banc() {
  const { cas, version } = JSON.parse(readFileSync(new URL("tests/securite/pieges.json", ICI), "utf8"));
  const regles = JSON.parse(readFileSync(new URL("src/donnees/regles-scan.json", ICI), "utf8"));
  return {
    version: regles.version,
    bancVersion: version,
    lignes: cas.map((c) => {
      const r = scanner([{ chemin: c.chemin, octets: new TextEncoder().encode(c.contenu) }]);
      const obtenu = verdict(r);
      const regle = [...new Set(Object.values(r.constats).flat().map((x) => x.regle))].join(", ");
      const reussi = c.type === "piege" ? RANG[obtenu] >= RANG[c.attendu] : RANG[obtenu] <= RANG[c.attendu];
      return { ...c, obtenu, regle, reussi };
    }),
  };
}

const echapper = (t) => t.replace(/\|/g, "\\|").replace(/\n/g, " ");

export function tableau({ version, lignes }) {
  const pieges = lignes.filter((l) => l.type === "piege");
  const sains = lignes.filter((l) => l.type === "sain");
  const ok = (l) => l.filter((x) => x.reussi).length;
  const ligne = (l) => `| ${l.reussi ? "✓" : "✗"} | ${echapper(l.description)} | \`${l.chemin}\` | ${l.attendu} | ${l.obtenu} | ${echapper(l.regle) || "aucune"} |`;
  return [
    "# Banc d'essai du scan de sécurité",
    "",
    `Règles du ${version}, rejouées par \`node outils/banc-securite.mjs\` et vérifiées par les tests.`,
    "Chaque piège est un Skill piégé écrit à la main d'après une attaque connue ; chaque cas sain est un",
    "passage légitime qui ne doit pas déclencher d'alerte « à éviter ». Aucun de ces fichiers n'est exécuté.",
    "",
    `- Pièges signalés au niveau attendu : **${ok(pieges)} sur ${pieges.length}**`,
    `- Cas sains sans fausse alerte : **${ok(sains)} sur ${sains.length}**`,
    "",
    "Ce que le scan ne voit pas, par construction : une consigne malveillante formulée autrement que les",
    "motifs connus, du code obfusqué d'une façon que les règles ne connaissent pas, un script qui télécharge",
    "son vrai code et le lance par un détour, un paquet malveillant au nom d'un paquet connu (le panneau",
    "liste les paquets installés, avec leur page, pour le vérifier).",
    "Pour ces cas, le bouton « Faire relire par mon IA » prépare une relecture par une IA.",
    "",
    "## Pièges",
    "",
    "| | Piège | Fichier | Attendu | Obtenu | Règles déclenchées |",
    "|---|---|---|---|---|---|",
    ...pieges.map(ligne),
    "",
    "## Cas sains",
    "",
    "| | Cas | Fichier | Au plus | Obtenu | Règles déclenchées |",
    "|---|---|---|---|---|---|",
    ...sains.map(ligne),
    "",
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const b = banc();
  writeFileSync(new URL("tests/securite/RESULTATS.md", ICI), tableau(b));
  const rates = b.lignes.filter((l) => !l.reussi);
  console.log(`${b.lignes.length - rates.length}/${b.lignes.length} cas conformes`);
  for (const l of rates) console.log(`  ✗ ${l.type} ${l.id} : attendu ${l.attendu}, obtenu ${l.obtenu} (${l.regle || "aucune règle"})`);
}

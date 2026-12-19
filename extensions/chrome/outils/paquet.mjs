// Construit le paquet à envoyer au Chrome Web Store :
//   node outils/paquet.mjs            → dist/installer-un-skill-<version>.zip
// Il ne prend que ce que l'extension charge et ses licences : manifest.json,
// _locales/, icones/, src/, LICENSE, CREDITS.md. Jamais tests/, outils/,
// package.json, README ni fiche du Store. Le ZIP est déterministe (même
// contenu, même empreinte) et construit avec le code de l'extension
// (src/lib/zip.js), testé par tests/paquet.test.mjs.

import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { creerZip } from "../src/lib/zip.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOSSIERS = ["_locales", "icones", "src"];
const FICHIERS = ["manifest.json", "LICENSE", "CREDITS.md"];
const CACHES = /(^|\/)(\.|__pycache__\/)/;

function parcourir(dossier) {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    return statSync(chemin).isDirectory() ? parcourir(chemin) : [chemin];
  });
}

/** Chemins relatifs du paquet, triés, et contrôles de cohérence. */
export function listerPaquet(racine = RACINE) {
  const chemins = [
    ...FICHIERS,
    ...DOSSIERS.flatMap((d) => parcourir(join(racine, d)).map((c) => relative(racine, c).split(sep).join("/"))),
  ].filter((c) => !CACHES.test(c)).sort();
  for (const f of FICHIERS) if (!existsSync(join(racine, f))) throw new Error(`Fichier absent : ${f}`);

  const manifeste = JSON.parse(readFileSync(join(racine, "manifest.json"), "utf8"));
  if (!/^\d+\.\d+\.\d+$/.test(manifeste.version)) throw new Error(`Version invalide : ${manifeste.version}`);
  const cites = [
    manifeste.background?.service_worker,
    manifeste.side_panel?.default_path,
    ...Object.values(manifeste.icons || {}),
    ...Object.values(manifeste.action?.default_icon || {}),
    manifeste.default_locale ? `_locales/${manifeste.default_locale}/messages.json` : null,
  ].filter(Boolean);
  for (const c of cites) if (!chemins.includes(c)) throw new Error(`Cité par la manifest mais absent du paquet : ${c}`);
  return { chemins, manifeste };
}

export async function construirePaquet({ racine = RACINE, sortie = join(RACINE, "dist") } = {}) {
  const { chemins, manifeste } = listerPaquet(racine);
  const zip = await creerZip(chemins.map((c) => ({ chemin: c, octets: new Uint8Array(readFileSync(join(racine, c))) })));
  mkdirSync(sortie, { recursive: true });
  const fichier = join(sortie, `installer-un-skill-${manifeste.version}.zip`);
  writeFileSync(fichier, zip);
  return { fichier, version: manifeste.version, fichiers: chemins.length, octets: zip.length, sha256: createHash("sha256").update(zip).digest("hex") };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = await construirePaquet();
  console.log(`${relative(process.cwd(), r.fichier)} : version ${r.version}, ${r.fichiers} fichiers, ${Math.round(r.octets / 1024)} Ko`);
  console.log(`SHA-256 ${r.sha256}`);
}

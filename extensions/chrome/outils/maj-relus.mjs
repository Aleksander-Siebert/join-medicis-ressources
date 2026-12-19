// Met à jour src/donnees/relus.js : les Skills relus par Join Médicis, lus
// dans le code du site (dépôt join-medicis) :
//   - src/lib/*-pack.ts          packs Join Médicis (slug, dossier du dépôt public) ;
//   - src/lib/external-skills.ts Skills externes recensés (dépôt, commit, date) ;
//   - scripts/sync-external-skills.sh  dossier du Skill dans chaque dépôt externe ;
//   - scripts/skill-security-allowlist.json  passages relus par Join Médicis
//     (alertes du scan jugées sans danger, avec leur raison).
//
// Usage : node outils/maj-relus.mjs ../../../join-medicis
// À relancer quand une fiche est ajoutée ou change de commit.

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const site = process.argv[2];
if (!site) {
  console.error("Usage : node outils/maj-relus.mjs <dossier du dépôt join-medicis>");
  process.exit(2);
}
const ICI = join(dirname(fileURLToPath(import.meta.url)), "..");
const lire = (p) => readFileSync(join(site, p), "utf8");
const FICHE = (slug) => `https://joinmedicis.com/ressources/skills/${slug}`;
const DEPOT_RESSOURCES = "Aleksander-Siebert/join-medicis-ressources";

// Packs Join Médicis : { slug: X_PACK_SLUG, repoDir?: "…", inDevelopment?: true }
const packs = [];
for (const f of readdirSync(join(site, "src/lib")).filter((n) => n.endsWith("-pack.ts") && n !== "skill-pack.ts")) {
  const t = lire(`src/lib/${f}`);
  const constante = t.match(/export const (\w+_PACK_SLUG) = "([^"]+)"/);
  if (!constante) continue;
  const [, nomConstante, slug] = constante;
  const tete = t.match(new RegExp(`\\{\\s*slug: ${nomConstante},[^\\n]*`))?.[0] || "";
  const repoDir = tete.match(/repoDir: "([^"]+)"/)?.[1] || slug;
  const enDev = /inDevelopment: true/.test(t);
  packs.push({ depot: DEPOT_RESSOURCES, dossier: `plugins/${repoDir}`, joinMedicis: true, fiche: enDev ? null : FICHE(slug) });
}
packs.sort((a, b) => a.dossier.localeCompare(b.dossier));

// Dossier de chaque Skill externe copié : slug|dépôt|commit|dossier|…
const dossiers = new Map();
for (const ligne of lire("scripts/sync-external-skills.sh").matchAll(/^\s*"([^"|]+)\|([^"|]+)\|([0-9a-f]{40})\|([^"|]*)\|/gm)) {
  dossiers.set(ligne[1], { depot: ligne[2], commit: ligne[3], dossier: ligne[4] });
}

// Skills externes : un bloc par entrée de premier niveau du tableau.
const externes = [];
const texte = lire("src/lib/external-skills.ts");
for (const bloc of texte.split(/\n  \{\n/).slice(1)) {
  const slug = bloc.match(/^\s*slug: "([^"]+)"/m)?.[1];
  const repoUrl = bloc.match(/repoUrl: "https:\/\/github\.com\/([^"/]+\/[^"/]+?)(?:\.git)?\/?"/)?.[1];
  const commit = bloc.match(/\bcommit: "([0-9a-f]{7,40})"/)?.[1];
  if (!slug || !repoUrl) continue;
  const copie = dossiers.get(slug);
  externes.push({
    depot: repoUrl,
    dossier: copie?.dossier || "",
    commit: copie?.commit || commit || null,
    verifieLe: bloc.match(/checkedAt: "(\d{4}-\d{2}-\d{2})"/)?.[1] || null,
    fiche: /inDevelopment: true/.test(bloc) ? null : FICHE(slug),
  });
}
externes.sort((a, b) => a.depot.localeCompare(b.depot));

const relectures = JSON.parse(lire("scripts/skill-security-allowlist.json"))
  .map(({ file, rule, reason }) => ({ fichier: file, regle: rule, raison: reason }));

const sortie = `// Skills relus par Join Médicis : produit par outils/maj-relus.mjs à partir
// du code du site joinmedicis.com. Ne pas modifier à la main.
//
// joinMedicis : Skill écrit par Join Médicis (tout commit du dépôt) ;
// sinon Skill externe relu au commit indiqué.

export const RELUS = ${JSON.stringify([...packs, ...externes], null, 2)};

// Passages relus : une alerte du scan sur ce fichier et cette ligne (fin du
// chemin) et cette règle est marquée « relue », avec sa raison, et ne compte
// plus dans le verdict. Seulement pour un Skill de la liste ci-dessus.
export const RELECTURES = ${JSON.stringify(relectures, null, 2)};
`;
writeFileSync(join(ICI, "src/donnees/relus.js"), sortie);
console.log(`${packs.length} packs Join Médicis, ${externes.length} Skills externes, ${relectures.length} passages relus écrits dans src/donnees/relus.js`);

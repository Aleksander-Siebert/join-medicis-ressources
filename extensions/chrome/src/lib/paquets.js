// Paquets qu'un Skill installe ou utilise (PyPI, npm), lus dans ses
// fichiers : requirements*.txt, pyproject.toml, package.json, et les
// commandes pip, uv, npm, npx, yarn, pnpm, bun de ses scripts et de ses
// textes. Le panneau les liste avec un lien vers leur page, pour vérifier
// qu'ils sont connus : l'extension ne contacte pas ces sites.

const NOM_PYPI = /^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?$/;
const NOM_NPM = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
const MAX_NOM = 100;

// Commandes d'installation ; le groupe 1 contient les arguments.
const COMMANDES = [
  { registre: "PyPI", rx: /(?:^|[\s;&|(`"'])(?:python3?\s+-m\s+)?(?:pip3?|uv\s+pip|pipx)\s+install\s+([^\n;&|#`)"']+)/g },
  { registre: "PyPI", rx: /(?:^|[\s;&|(`"'])(?:uv|poetry)\s+add\s+([^\n;&|#`)"']+)/g },
  { registre: "npm", rx: /(?:^|[\s;&|(`"'])(?:npm\s+(?:i|install|add)|yarn\s+(?:global\s+)?add|pnpm\s+(?:add|i|install)|bun\s+(?:add|install|i))\s+([^\n;&|#`)"']+)/g },
  { registre: "npm", rx: /(?:^|[\s;&|(`"'])(?:npx|bunx|pnpm\s+dlx)\s+((?:-{1,2}[\w-]+\s+)*@?[\w./~-]+(?:@[\w.^~<>=*-]+)?)/g },
];

/** Nom d'un paquet PyPI sans version ni extras (« requests[socks]>=2 » → « requests »). */
function nomPypi(brut) {
  const nom = brut.trim().split(/[\s\[<>=!~;@,]/)[0];
  return NOM_PYPI.test(nom) && nom.length <= MAX_NOM ? nom : null;
}

/** Nom d'un paquet npm sans version (« @scope/x@1.2 » → « @scope/x »). */
function nomNpm(brut) {
  let nom = brut.trim();
  const arobase = nom.indexOf("@", 1);
  if (arobase > 0) nom = nom.slice(0, arobase);
  nom = nom.toLowerCase();
  return NOM_NPM.test(nom) && nom.length <= MAX_NOM ? nom : null;
}

function lien(registre, nom) {
  return registre === "PyPI" ? `https://pypi.org/project/${nom}/` : `https://www.npmjs.com/package/${nom}`;
}

/** Arguments d'une commande : les noms de paquets, sans options, chemins ni adresses. */
function argumentsPaquets(texte) {
  const mots = texte.trim().split(/\s+/);
  const noms = [];
  for (let i = 0; i < mots.length; i += 1) {
    const m = mots[i];
    if (/^-(r|c|e|-requirement|-constraint|-editable|-index-url|-extra-index-url|-target|-prefix|-registry)$/.test(m)) { i += 1; continue; }
    if (m.startsWith("-") || m.startsWith("$") || m.includes("/") && !m.startsWith("@") || /^[.~]/.test(m) || /:\/\//.test(m) || /\.(txt|toml|whl|tgz|tar\.gz|zip|json)$/i.test(m)) continue;
    noms.push(m.replace(/^["']|["']$/g, ""));
  }
  return noms;
}

/**
 * @param {{chemin: string, texte: string}[]} fichiers fichiers texte du Skill
 * @returns {{registre: "PyPI"|"npm", nom: string, lien: string, ou: string}[]}
 */
export function paquetsInstalles(fichiers) {
  const vus = new Map();
  const ajouter = (registre, brut, ou) => {
    const nom = registre === "PyPI" ? nomPypi(brut) : nomNpm(brut);
    if (!nom) return;
    const cle = `${registre}:${registre === "PyPI" ? nom.toLowerCase().replace(/[-_.]+/g, "-") : nom}`;
    if (!vus.has(cle)) vus.set(cle, { registre, nom, lien: lien(registre, nom), ou });
  };
  for (const { chemin, texte } of fichiers) {
    const base = chemin.slice(chemin.lastIndexOf("/") + 1).toLowerCase();
    if (/^requirements[\w.-]*\.(txt|in)$/.test(base)) {
      for (const ligne of texte.split(/\r?\n/)) {
        const l = ligne.replace(/\s+#.*$/, "").trim();
        if (!l || l.startsWith("#") || l.startsWith("-") || /:\/\//.test(l)) continue;
        ajouter("PyPI", l, chemin);
      }
    } else if (base === "package.json") {
      try {
        const p = JSON.parse(texte);
        for (const champ of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
          for (const nom of Object.keys(p?.[champ] || {})) ajouter("npm", nom, chemin);
        }
      } catch { /* package.json illisible : ignoré */ }
    } else if (base === "pyproject.toml") {
      for (const bloc of texte.matchAll(/^(?:dependencies|requires)\s*=\s*\[([\s\S]*?)\]/gm)) {
        for (const m of bloc[1].matchAll(/["']([^"']+)["']/g)) ajouter("PyPI", m[1], chemin);
      }
    }
    for (const { registre, rx } of COMMANDES) {
      rx.lastIndex = 0;
      for (const m of texte.matchAll(rx)) {
        for (const nom of argumentsPaquets(m[1])) ajouter(registre, nom, chemin);
      }
    }
  }
  return [...vus.values()].sort((a, b) => a.registre.localeCompare(b.registre) || a.nom.localeCompare(b.nom));
}

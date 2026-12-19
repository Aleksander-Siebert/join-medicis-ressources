// Version allégée d'un Skill rangé dans un gros dossier (souvent un Skill
// posé à la racine de son dépôt, avec le code, les tests et la doc du
// projet autour). On garde ce qui fait le Skill selon la spécification
// Agent Skills (SKILL.md, scripts/, references/, assets/), les dossiers
// voisins courants (reference/, templates/, modules/), la licence, et tout
// fichier ou dossier que le SKILL.md cite. Le reste est écarté et listé.

const DOSSIERS_DU_SKILL = new Set(["scripts", "references", "reference", "assets", "templates", "modules"]);
const A_LA_RACINE = /^(skill\.md|licen[cs]e(\.[a-z]+)?|notice(\.[a-z]+)?|copying(\.[a-z]+)?)$/i;

/** Seuils au-delà desquels on allège : la limite connue la plus basse des IA. */
export const SEUIL_ALLEGEMENT = { fichiers: 200, octets: 100 * 1024 * 1024 };

/** Chemins relatifs que cite un SKILL.md (liens, code en ligne, chemins nus). */
export function citations(texte) {
  const brut = [];
  for (const m of texte.matchAll(/\]\(([^)\s]+)\)/g)) brut.push(m[1]);
  for (const m of texte.matchAll(/`([^`\s]+)`/g)) brut.push(m[1]);
  for (const m of texte.matchAll(/(?:^|[\s("'])((?:\.\/)?[\w.-]+\/[\w./-]*[\w-])/gm)) brut.push(m[1]);
  const propres = new Set();
  for (let c of brut) {
    if (/^[a-z]+:/i.test(c) || c.startsWith("#") || c.startsWith("/")) continue;
    c = c.split("#")[0].replace(/^\.\//, "").replace(/[.,;:]+$/, "").replace(/\/+$/, "");
    if (c && !c.includes("..")) propres.add(c);
  }
  return propres;
}

/**
 * @param {{path: string, size: number}[]} fichiers chemins relatifs au dossier du Skill
 * @param {string} texteSkill contenu du SKILL.md
 * @returns {{garde: {path: string, size: number}[], ecartes: {path: string, size: number}[], parDossier: {dossier: string, fichiers: number}[]}}
 */
export function alleger(fichiers, texteSkill) {
  const cites = [...citations(texteSkill)];
  const estCite = (p) => cites.some((c) => c === p || p.startsWith(`${c}/`) || c.endsWith(`/${p}`));
  const garde = [];
  const ecartes = [];
  for (const f of fichiers) {
    const premier = f.path.split("/")[0];
    const racine = !f.path.includes("/");
    if ((racine && A_LA_RACINE.test(f.path)) || (!racine && DOSSIERS_DU_SKILL.has(premier.toLowerCase())) || estCite(f.path)) garde.push(f);
    else ecartes.push(f);
  }
  const compte = new Map();
  for (const f of ecartes) {
    const d = f.path.includes("/") ? `${f.path.split("/")[0]}/` : "(fichiers à la racine)";
    compte.set(d, (compte.get(d) || 0) + 1);
  }
  const parDossier = [...compte].map(([dossier, n]) => ({ dossier, fichiers: n })).sort((a, b) => b.fichiers - a.fichiers);
  return { garde, ecartes, parDossier };
}

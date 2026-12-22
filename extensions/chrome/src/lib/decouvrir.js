// Trouve les Skills d'un dépôt à partir de son arbre complet (une seule
// requête à GitHub). Un Skill est un dossier qui contient un SKILL.md ;
// tous les fichiers sous ce dossier lui appartiennent.

// Jamais téléchargés ni mis dans le ZIP. Leur présence dans un Skill est
// quand même signalée par le scan (liste « embarques ») : un node_modules
// livré avec un Skill est la cachette des Skills piégés de skills.sh
// (JFrog, 21 décembre 2026).
const IGNORES = new Set(["node_modules", ".git", "__pycache__", ".venv", "venv"]);

function ignore(chemin) {
  return chemin.split("/").some((s) => IGNORES.has(s));
}

function dossierDe(chemin) {
  const i = chemin.lastIndexOf("/");
  return i === -1 ? "" : chemin.slice(0, i);
}

function nomDe(dossier, repo) {
  if (!dossier) return repo;
  return dossier.slice(dossier.lastIndexOf("/") + 1);
}

/**
 * @param {{path: string, type: string, mode?: string, size?: number}[]} entrees arbre GitHub
 * @param {string} repo nom du dépôt (nom d'un Skill posé à la racine)
 * @returns {{dossier: string, nom: string, skillMd: string, fichiers: {path: string, size: number}[], liens: string[], embarques: string[], imbriques: string[], routeur: boolean}[]}
 */
export function decouvrir(entrees, repo = "") {
  const skillMds = entrees.filter(
    (e) => e.type === "blob" && /(^|\/)skill\.md$/i.test(e.path) && !ignore(e.path),
  );
  const chemins = new Set(entrees.map((e) => e.path));
  const skills = skillMds.map((e) => {
    const dossier = dossierDe(e.path);
    // Routeur d'un pack (convention Join Médicis : <pack>/claude-ai/SKILL.md
    // à côté de <pack>/.claude-plugin/plugin.json) : il ne marche qu'avec le
    // ZIP complet du pack, qui range les modules à côté de lui.
    const parent = dossierDe(dossier);
    const routeur = /(^|\/)claude-ai$/.test(dossier) && chemins.has(`${parent ? `${parent}/` : ""}.claude-plugin/plugin.json`);
    const prefixe = dossier ? `${dossier}/` : "";
    const sous = entrees.filter((x) => x.path.startsWith(prefixe));
    const dedans = sous.filter((x) => !ignore(x.path));
    return {
      dossier,
      nom: nomDe(dossier, repo),
      skillMd: e.path,
      fichiers: dedans.filter((x) => x.type === "blob" && x.mode !== "120000").map((x) => ({ path: x.path, size: x.size || 0 })),
      liens: dedans.filter((x) => x.mode === "120000").map((x) => x.path),
      embarques: sous.filter((x) => x.type === "blob" && ignore(x.path) && !x.path.split("/").includes(".git")).map((x) => x.path),
      imbriques: [],
      routeur,
    };
  });
  for (const s of skills) {
    const prefixe = s.dossier ? `${s.dossier}/` : "";
    s.imbriques = skillMds
      .map((e) => e.path)
      .filter((p) => p !== s.skillMd && p.startsWith(prefixe));
  }
  return skills.sort((a, b) => a.dossier.localeCompare(b.dossier));
}

/**
 * Choisit ce que la page montre.
 * - fichier SKILL.md ou dossier d'un Skill (ou sous-dossier) : ce Skill ;
 * - dossier qui contient des Skills : ceux-là ;
 * - racine : tous.
 */
export function selectionner(skills, chemin) {
  const c = (chemin || "").replace(/\/+$/, "").replace(/(^|\/)skill\.md$/i, "");
  if (!c) return { mode: "liste", skills };
  const parent = skills
    .filter((s) => s.dossier === c || (s.dossier && c.startsWith(`${s.dossier}/`)) || (!s.dossier && false))
    .sort((a, b) => b.dossier.length - a.dossier.length)[0];
  if (parent) return { mode: "un", skills: [parent] };
  const dessous = skills.filter((s) => s.dossier.startsWith(`${c}/`));
  return { mode: "liste", skills: dessous };
}

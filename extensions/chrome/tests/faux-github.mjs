// Faux GitHub pour les tests : sert l'API (dépôt, commits, arbre) et les
// fichiers bruts d'un dépôt décrit en mémoire. Compte les appels.

/**
 * @param {object} d
 * @param {string} d.owner
 * @param {string} d.repo
 * @param {string} d.brancheParDefaut
 * @param {Record<string, string>} d.branches nom de branche → sha
 * @param {Record<string, string|Uint8Array>} d.fichiers chemin → contenu
 * @param {Record<string, string>} [d.modes] chemin → mode (ex. 120000 pour un lien)
 * @param {string} [d.licence] identifiant SPDX (MIT par défaut)
 * @param {number} [d.etoiles] étoiles du dépôt
 * @param {boolean} [d.limite] simule la limite de l'API atteinte
 * @param {boolean} [d.tronque] simule un arbre tronqué par GitHub (très gros dépôt)
 */
export function fauxGitHub(d) {
  const appels = [];
  const enc = new TextEncoder();
  const octets = (v) => (typeof v === "string" ? enc.encode(v) : v);
  const json = (corps, statut = 200, entetes = {}) =>
    new Response(JSON.stringify(corps), { status: statut, headers: { "content-type": "application/json", ...entetes } });

  const dossiers = new Set();
  for (const p of Object.keys(d.fichiers)) {
    const parts = p.split("/");
    for (let i = 1; i < parts.length; i += 1) dossiers.add(parts.slice(0, i).join("/"));
  }
  const arbre = [
    ...[...dossiers].map((p) => ({ path: p, type: "tree", mode: "040000" })),
    ...Object.entries(d.fichiers).map(([p, v]) => ({ path: p, type: "blob", mode: d.modes?.[p] || "100644", size: octets(v).length })),
  ].sort((a, b) => a.path.localeCompare(b.path));

  async function http(url) {
    appels.push(url);
    if (d.limite) return json({ message: "API rate limit exceeded" }, 403, { "x-ratelimit-remaining": "0" });
    const u = new URL(url);
    if (u.hostname === "raw.githubusercontent.com") {
      const [, owner, repo, , ...chemin] = u.pathname.split("/");
      const p = chemin.map(decodeURIComponent).join("/");
      if (owner !== d.owner || repo !== d.repo || !(p in d.fichiers)) return new Response("404", { status: 404 });
      return new Response(octets(d.fichiers[p]));
    }
    const base = `/repos/${d.owner}/${d.repo}`;
    const chemin = decodeURIComponent(u.pathname);
    if (chemin === base) return json({ default_branch: d.brancheParDefaut, private: false, license: { spdx_id: d.licence || "MIT" }, stargazers_count: d.etoiles ?? 0 });
    if (chemin.startsWith(`${base}/commits/`)) {
      const ref = chemin.slice(`${base}/commits/`.length);
      const sha = d.branches[ref] || (Object.values(d.branches).includes(ref) ? ref : null);
      if (!sha) return json({ message: "Not Found" }, 404);
      return json({ sha, commit: { committer: { date: "2026-12-18T10:00:00Z" } } });
    }
    if (chemin.startsWith(`${base}/git/trees/`)) return json({ sha: "arbre", tree: arbre, truncated: Boolean(d.tronque) });
    return json({ message: "Not Found" }, 404);
  }
  return { http, appels };
}

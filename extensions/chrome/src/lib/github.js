// Dialogue avec GitHub : lecture de l'adresse, branche réelle, arbre du
// dépôt en une requête, contenu brut des fichiers à un commit figé.
// `http` est injectable (tests) ; par défaut, fetch du navigateur.

const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";

/**
 * Lit une adresse GitHub.
 * @returns {null | {owner: string, repo: string, type: "racine"|"dossier"|"fichier", reste: string[]}}
 *   `reste` : segments après /tree/ ou /blob/ (branche puis chemin, encore mêlés :
 *   une branche peut contenir « / »).
 */
export function lireAdresse(adresse) {
  let url;
  try { url = new URL(adresse); } catch { return null; }
  if (url.hostname !== "github.com") return null;
  const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts.length < 2) return null;
  const [owner, repo] = parts;
  if (!/^[A-Za-z0-9-]+$/.test(owner) || !/^[A-Za-z0-9._-]+$/.test(repo)) return null;
  const nom = repo.replace(/\.git$/, "");
  if (parts.length === 2) return { owner, repo: nom, type: "racine", reste: [] };
  if ((parts[2] === "tree" || parts[2] === "blob") && parts.length >= 4) {
    return { owner, repo: nom, type: parts[2] === "tree" ? "dossier" : "fichier", reste: parts.slice(3) };
  }
  return null;
}

export class ErreurGitHub extends Error {
  constructor(message, statut) {
    super(message);
    this.statut = statut;
  }
}

/**
 * @param {{http?: typeof fetch, jeton?: string}} options
 */
export function creerGitHub({ http = globalThis.fetch.bind(globalThis), jeton = "" } = {}) {
  let requetes = 0;

  async function api(chemin) {
    requetes += 1;
    const entetes = { Accept: "application/vnd.github+json" };
    if (jeton) entetes.Authorization = `Bearer ${jeton}`;
    const rep = await http(`${API}${chemin}`, { headers: entetes });
    if (rep.status === 404) return null;
    if (rep.status === 403 || rep.status === 429) {
      const reste = rep.headers.get("x-ratelimit-remaining");
      if (reste === "0") {
        throw new ErreurGitHub(
          "GitHub limite les consultations sans compte. Réessaie dans une heure, ou ajoute un jeton GitHub dans les réglages de l'extension.",
          rep.status,
        );
      }
      throw new ErreurGitHub(`GitHub a refusé la demande (code ${rep.status}).`, rep.status);
    }
    if (!rep.ok) throw new ErreurGitHub(`GitHub ne répond pas correctement (code ${rep.status}).`, rep.status);
    return rep.json();
  }

  /** Branche par défaut et commit de tête. */
  async function depot(owner, repo) {
    const info = await api(`/repos/${owner}/${repo}`);
    if (!info) throw new ErreurGitHub("Dépôt introuvable : il est peut-être privé ou a été renommé.", 404);
    return {
      brancheParDefaut: info.default_branch,
      prive: Boolean(info.private),
      licence: info.license?.spdx_id && info.license.spdx_id !== "NOASSERTION" ? info.license.spdx_id : null,
      etoiles: Number.isInteger(info.stargazers_count) ? info.stargazers_count : null,
    };
  }

  /** Commit d'une référence (branche, étiquette ou empreinte), ou null. */
  async function commit(owner, repo, ref) {
    const c = await api(`/repos/${owner}/${repo}/commits/${encodeURIComponent(ref)}`);
    return c ? { sha: c.sha, date: c.commit?.committer?.date || null } : null;
  }

  /**
   * Sépare branche et chemin dans les segments après /tree/ ou /blob/.
   * Essaie la branche la plus courte d'abord (cas le plus fréquent).
   */
  async function resoudre(adresse) {
    const { owner, repo, type, reste } = adresse;
    const infos = await depot(owner, repo);
    if (type === "racine") {
      const c = await commit(owner, repo, infos.brancheParDefaut);
      if (!c) throw new ErreurGitHub("Impossible de lire le dernier commit du dépôt.", 404);
      return { ...infos, ref: infos.brancheParDefaut, sha: c.sha, dateCommit: c.date, chemin: "" };
    }
    for (let i = 1; i <= Math.min(reste.length, 6); i += 1) {
      const ref = reste.slice(0, i).join("/");
      const c = await commit(owner, repo, ref);
      if (c) return { ...infos, ref, sha: c.sha, dateCommit: c.date, chemin: reste.slice(i).join("/") };
    }
    throw new ErreurGitHub("Branche introuvable dans l'adresse de la page.", 404);
  }

  /** Arbre complet du dépôt à un commit : [{path, type, mode, size}]. */
  async function arbre(owner, repo, sha) {
    const a = await api(`/repos/${owner}/${repo}/git/trees/${sha}?recursive=1`);
    if (!a) throw new ErreurGitHub("Arbre du dépôt introuvable.", 404);
    return { entrees: a.tree || [], tronque: Boolean(a.truncated) };
  }

  /** Contenu brut d'un fichier à un commit, en octets. */
  async function fichier(owner, repo, sha, chemin) {
    const segments = chemin.split("/").map(encodeURIComponent).join("/");
    const rep = await http(`${RAW}/${owner}/${repo}/${sha}/${segments}`);
    if (!rep.ok) throw new ErreurGitHub(`Fichier illisible : ${chemin} (code ${rep.status}).`, rep.status);
    return new Uint8Array(await rep.arrayBuffer());
  }

  return { resoudre, arbre, fichier, depot, commit, get requetes() { return requetes; } };
}

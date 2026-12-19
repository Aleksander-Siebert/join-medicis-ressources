// Le Skill ouvert fait-il partie de ceux que Join Médicis a relus ?
// Liste dans src/donnees/relus.js (produite depuis le code du site).

import { RELUS, RELECTURES } from "../donnees/relus.js";

const RESSOURCES = "aleksander-siebert/join-medicis-ressources";

/**
 * @param {{owner: string, repo: string, dossier: string, sha: string}} skill
 * @returns {null | {joinMedicis: boolean, fiche: string|null, commit: string|null, verifieLe: string|null, memeVersion: boolean, versionRelue: boolean}}
 *   `versionRelue` : le contenu est celui que Join Médicis a relu (Skill Join
 *   Médicis, ou Skill externe au commit relu) ; seules ces versions profitent
 *   des passages relus.
 */
export function trouverRelu({ owner, repo, dossier, sha }, liste = RELUS) {
  const depot = `${owner}/${repo}`.toLowerCase();
  const dedans = (d) => !d || dossier === d || dossier.startsWith(`${d}/`);
  const r = liste.find((x) => x.depot.toLowerCase() === depot && dedans(x.dossier));
  if (r) {
    const commit = r.commit || null;
    return {
      joinMedicis: Boolean(r.joinMedicis),
      fiche: r.fiche || null,
      commit,
      verifieLe: r.verifieLe || null,
      memeVersion: Boolean(r.joinMedicis) || !commit || Boolean(sha && sha.startsWith(commit)),
      versionRelue: Boolean(r.joinMedicis) || Boolean(commit && sha && sha.startsWith(commit)),
    };
  }
  // Tout Skill des packs du dépôt de ressources est un Skill Join Médicis,
  // même sans fiche (pack en construction).
  if (depot === RESSOURCES && dossier.startsWith("plugins/")) {
    return { joinMedicis: true, fiche: null, commit: null, verifieLe: null, memeVersion: true, versionRelue: true };
  }
  return null;
}

/**
 * Marque les alertes déjà relues par Join Médicis (même fichier et ligne,
 * même règle) : elles restent affichées avec leur raison, sans compter dans
 * le verdict. À n'appliquer qu'à un Skill reconnu par trouverRelu, dans la
 * version relue (`versionRelue`). Le chemin relu doit correspondre à des
 * segments entiers (« scripts/a.py:3 » ne marque pas « xscripts/a.py:3 »).
 * @param {ReturnType<import("./scanner.js").scanner>} scan
 * @param {string} dossier dossier du Skill dans le dépôt
 */
export function appliquerRelectures(scan, dossier, liste = RELECTURES) {
  let n = 0;
  for (const constats of Object.values(scan.constats)) {
    for (const c of constats) {
      const complet = dossier ? `${dossier}/${c.ou}` : c.ou;
      const r = liste.find((x) => (x.regle === c.regle || x.regle === c.id) && (complet === x.fichier || complet.endsWith(`/${x.fichier}`)));
      if (r) { c.relu = r.raison; n += 1; }
    }
  }
  return n;
}

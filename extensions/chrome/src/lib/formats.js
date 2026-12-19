// Types de fichiers qu'une IA accepte dans un Skill importé. Seul Gemini
// publie une liste (src/donnees/ia.js, champ formats) ; pour les autres IA,
// tout passe.

function extension(nom) {
  const base = nom.slice(nom.lastIndexOf("/") + 1);
  const i = base.lastIndexOf(".");
  return i > 0 ? base.slice(i).toLowerCase() : "";
}

export function estTexte(octets) {
  if (octets.subarray(0, 8192).includes(0)) return false;
  try { new TextDecoder("utf-8", { fatal: true }).decode(octets); return true; } catch { return false; }
}

/**
 * Fichiers qu'une IA accepte (types de fichiers publiés par l'IA, voir
 * src/donnees/ia.js) : SKILL.md toujours, les types acceptés, les autres
 * fichiers texte ; pas les types refusés ni les binaires inconnus.
 * @param {{chemin: string, taille: number, texte: boolean}[]} liste
 */
export function filtrerPourIA(liste, ia) {
  const f = ia.formats;
  if (!f) return { garde: liste, ecartes: [] };
  const garde = [];
  const ecartes = [];
  for (const x of liste) {
    const ext = extension(x.chemin);
    const ok = /^skill\.md$/i.test(x.chemin)
      || f.acceptes.includes(ext)
      || (!f.refuses.includes(ext) && x.texte);
    (ok ? garde : ecartes).push(x);
  }
  return { garde, ecartes };
}

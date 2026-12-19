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

/**
 * Version réduite sous un nombre de fichiers, pour une IA qui refuserait le
 * ZIP complet : retire en entier les dossiers de médias (sons, vidéos,
 * images, polices, archives, ou tout fichier non texte) les plus fournis,
 * jusqu'à passer sous `max`. SKILL.md, scripts, références et autres
 * fichiers texte restent.
 * @param {{chemin: string, taille: number, texte: boolean}[]} liste
 * @returns {{garde: typeof liste, ecartes: typeof liste, parDossier: {dossier: string, fichiers: number}[], suffit: boolean}}
 */
const MEDIAS = /\.(mp3|wav|ogg|oga|m4a|flac|aac|opus|aiff?|mp4|mov|webm|avi|mkv|m4v|png|jpe?g|gif|webp|heic|tiff?|bmp|ico|psd|ttf|otf|woff2?|zip|tar|gz|tgz|7z|rar|bz2|xz)$/i;

export function reduire(liste, max) {
  if (liste.length <= max) return { garde: liste, ecartes: [], parDossier: [], suffit: true };
  const groupes = new Map();
  for (const x of liste) {
    if ((x.texte && !MEDIAS.test(x.chemin)) || /^skill\.md$/i.test(x.chemin)) continue;
    const dossier = x.chemin.includes("/") ? x.chemin.slice(0, x.chemin.lastIndexOf("/") + 1) : "";
    if (!groupes.has(dossier)) groupes.set(dossier, []);
    groupes.get(dossier).push(x);
  }
  const tries = [...groupes].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const retires = new Set();
  const parDossier = [];
  let reste = liste.length;
  for (const [dossier, xs] of tries) {
    if (reste <= max) break;
    for (const x of xs) retires.add(x);
    parDossier.push({ dossier: dossier || "(racine)", fichiers: xs.length });
    reste -= xs.length;
  }
  const garde = liste.filter((x) => !retires.has(x));
  return { garde, ecartes: liste.filter((x) => retires.has(x)), parDossier, suffit: garde.length <= max };
}

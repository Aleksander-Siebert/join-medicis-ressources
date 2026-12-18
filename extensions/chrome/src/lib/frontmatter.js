// Lecture de l'en-tête YAML d'un SKILL.md, sans dépendance.
// Gère ce que l'on trouve dans les Skills publiés : valeurs simples, entre
// guillemets, blocs repliés (>, >-) ou littéraux (|, |-), et ignore les
// sous-clés (metadata:, listes) sans planter.

const DEBUT = /^\uFEFF?---[ \t]*\r?\n/;

/**
 * @param {string} texte contenu du SKILL.md
 * @returns {{present: boolean, data: Record<string, string>, corps: string, erreur: string|null, lignes: number}}
 *   `lignes` : nombre de lignes de l'en-tête, délimiteurs compris.
 */
export function lireFrontmatter(texte) {
  const vide = { present: false, data: {}, corps: texte, erreur: null, lignes: 0 };
  const debut = texte.match(DEBUT);
  if (!debut) return vide;
  const reste = texte.slice(debut[0].length);
  const fin = reste.match(/^---[ \t]*(\r?\n|$)/m);
  if (!fin) return { ...vide, erreur: "en-tête YAML sans ligne de fermeture « --- »" };
  const bloc = reste.slice(0, fin.index);
  const corps = reste.slice(fin.index + fin[0].length);
  const lignesBloc = bloc.split(/\r?\n/);
  const data = {};
  let i = 0;
  while (i < lignesBloc.length) {
    const ligne = lignesBloc[i];
    const m = ligne.match(/^([A-Za-z0-9_-]+)[ \t]*:(?:[ \t]+(.*?))?[ \t]*$/);
    if (!m) { i += 1; continue; }
    const cle = m[1];
    let valeur = m[2] ?? "";
    if (/^[>|][+-]?$/.test(valeur)) {
      const style = valeur[0];
      const garde = valeur.endsWith("+");
      const suite = [];
      i += 1;
      while (i < lignesBloc.length && (/^[ \t]+/.test(lignesBloc[i]) || lignesBloc[i].trim() === "")) {
        suite.push(lignesBloc[i]);
        i += 1;
      }
      while (suite.length && suite[suite.length - 1].trim() === "") suite.pop();
      const marge = Math.min(...suite.filter((l) => l.trim()).map((l) => l.match(/^[ \t]*/)[0].length), Infinity);
      const propres = suite.map((l) => (l.trim() ? l.slice(marge === Infinity ? 0 : marge) : ""));
      data[cle] = style === "|" ? propres.join("\n") : replier(propres);
      if (garde) data[cle] += "\n";
      continue;
    }
    if (valeur === "") {
      // Sous-clés ou liste : on saute les lignes indentées.
      i += 1;
      while (i < lignesBloc.length && (/^[ \t]+/.test(lignesBloc[i]) || /^-[ \t]/.test(lignesBloc[i]))) i += 1;
      data[cle] = "";
      continue;
    }
    data[cle] = scalaire(valeur);
    i += 1;
  }
  return { present: true, data, corps, erreur: null, lignes: lignesBloc.length + 2 };
}

function replier(lignes) {
  let out = "";
  for (const l of lignes) {
    if (l === "") out += "\n";
    else out += (out && !out.endsWith("\n") ? " " : "") + l.trim();
  }
  return out.trim();
}

function scalaire(v) {
  if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
    return v.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, "\n").replace(/\\\\/g, "\\");
  }
  if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) {
    return v.slice(1, -1).replace(/''/g, "'");
  }
  return v.replace(/[ \t]+#.*$/, "");
}

/**
 * Remplace la valeur du champ `name` dans l'en-tête (pour un nom corrigé).
 * @returns {string} le texte modifié, ou le texte d'origine s'il n'y a pas de champ name.
 */
export function remplacerNom(texte, nouveau) {
  const debut = texte.match(DEBUT);
  if (!debut) return texte;
  const fin = texte.slice(debut[0].length).match(/^---[ \t]*(\r?\n|$)/m);
  if (!fin) return texte;
  const finBloc = debut[0].length + fin.index;
  const bloc = texte.slice(debut[0].length, finBloc);
  const nouveauBloc = bloc.replace(/^name[ \t]*:.*$/m, `name: ${nouveau}`);
  return texte.slice(0, debut[0].length) + nouveauBloc + texte.slice(finBloc);
}

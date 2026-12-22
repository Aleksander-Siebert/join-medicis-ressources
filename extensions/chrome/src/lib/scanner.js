// Scan de sécurité d'un Skill, entièrement dans le navigateur.
// Les règles sont dans src/donnees/regles-scan.json, partagées avec le scan
// du site joinmedicis.com (scripts/scan-skills.py) : même fichier, même
// banc d'essai (tests/securite/pieges.json), même verdict des deux côtés.
// Ce module ajoute ce qu'une expression régulière ne sait pas faire seule :
// texte invisible, texte encodé en base64, adresses trompeuses, binaires.
// Un constat est une alerte à lire, pas une condamnation.

import REGLES from "../donnees/regles-scan.json" with { type: "json" };

export const EXT_SCRIPT = new Set([".py", ".sh", ".bash", ".zsh", ".js", ".mjs", ".cjs", ".ts", ".ps1", ".rb", ".pl", ".php", ".bat", ".cmd"]);
const EXT_SHELL = new Set([".sh", ".bash", ".zsh", ".ps1", ".bat", ".cmd"]);
const SHEBANG_SHELL = /^#!\S*\b(ba|z|da|k)?sh\b|^#!\S*env\s+(ba|z|da|k)?sh\b/;
const EXT_IMAGE = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico"]);
const EXT_OFFICE = new Set([".xlsx", ".docx", ".pptx"]);
const EXT_PROGRAMME = new Set([".exe", ".dll", ".so", ".dylib", ".bin", ".jar", ".class", ".msi", ".scr", ".com"]);
const EXT_ARCHIVE = new Set([".zip", ".tar", ".gz", ".tgz", ".7z", ".rar", ".xz", ".bz2"]);
const AUDIO = { ".mp3": [[0x49, 0x44, 0x33], [0xff, 0xfb], [0xff, 0xf3], [0xff, 0xf2]], ".ogg": [[0x4f, 0x67, 0x67, 0x53]], ".wav": [[0x52, 0x49, 0x46, 0x46]] };
// En-têtes de programmes : Windows (MZ), Linux (ELF), macOS (Mach-O), Java.
const PROGRAMMES = [[0x4d, 0x5a], [0x7f, 0x45, 0x4c, 0x46], [0xfe, 0xed, 0xfa, 0xce], [0xfe, 0xed, 0xfa, 0xcf], [0xce, 0xfa, 0xed, 0xfe], [0xcf, 0xfa, 0xed, 0xfe], [0xca, 0xfe, 0xba, 0xbe]];
const ARCHIVES = [[0x50, 0x4b, 0x03, 0x04], [0x1f, 0x8b], [0x37, 0x7a, 0xbc, 0xaf], [0x52, 0x61, 0x72, 0x21]];

const INVISIBLE = /[\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff\u{E0000}-\u{E007F}]/gu;
const TAGS = /[\u{E0000}-\u{E007F}]/u;
const BIDI = /[\u202a-\u202e\u2066-\u2069]/;
const ZWJ = "\u200d";
const BLOC_ENCODE = /[A-Za-z0-9+/=]{300,}/;
const BASE64 = /[A-Za-z0-9+/]{40,}={0,2}/g;
const ADRESSE = /https?:\/\/([^\s/:?#)\]"'<>`]+)/g;

export const FAMILLES = REGLES.familles;
const ORDRE = { lire: 1, eviter: 2 };

// Règles compilées une fois. Sans drapeau « u » : les motifs restent
// compatibles avec le module re de Python.
const COMPILEES = REGLES.regles.map((r) => ({
  ...r,
  rx: new RegExp(r.motif, (r.insensible ? "i" : "") + (r.multiligne ? "g" : "")),
}));
// Portée « chemin » : la règle porte sur le chemin du fichier, pas sur son
// contenu (ex. un dossier node_modules livré avec le Skill).
const CHEMINS = COMPILEES.filter((r) => r.portee === "chemin");
const CONTENU = COMPILEES.filter((r) => r.portee !== "chemin");
const LIGNE = CONTENU.filter((r) => !r.multiligne);
const MULTI = CONTENU.filter((r) => r.multiligne);
const CONSIGNES = LIGNE.filter((r) => r.famille === "injection" && r.portee !== "scripts");

function extension(nom) {
  const i = nom.lastIndexOf(".");
  return i > nom.lastIndexOf("/") ? nom.slice(i).toLowerCase() : "";
}

function commencePar(octets, signatures) {
  return signatures.some((sig) => sig.every((b, i) => octets[i] === b));
}

/** Décode en UTF-8 strict, ou null si le contenu n'est pas du texte. */
function enTexte(octets) {
  if (octets.subarray(0, 8192).includes(0)) return null;
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(octets);
  } catch {
    return null;
  }
}

/** Caractère invisible, sauf le liant des émojis composés (légitime). */
function invisible(ligne) {
  for (const m of ligne.matchAll(INVISIBLE)) {
    const i = m.index;
    if (m[0] === ZWJ && i > 0 && i < ligne.length - 1 && ligne.codePointAt(i - 1) > 0x2000 && ligne.charCodeAt(i + 1) > 0x2000) continue;
    return true;
  }
  return false;
}

/** Texte lisible caché en base64 (au moins 90% de caractères imprimables, des espaces). */
function decoderBase64(bloc) {
  let brut;
  try { brut = atob(bloc.length % 4 ? bloc + "=".repeat(4 - (bloc.length % 4)) : bloc); } catch { return null; }
  if (brut.length < 20) return null;
  let lisibles = 0;
  for (let i = 0; i < brut.length; i += 1) {
    const c = brut.charCodeAt(i);
    if ((c >= 32 && c < 127) || c === 10 || c === 13 || c === 9) lisibles += 1;
  }
  return lisibles / brut.length >= 0.9 && brut.includes(" ") ? brut : null;
}

function concerne(regle, script, shell) {
  if (regle.portee === "tout") return true;
  if (regle.portee === "scripts") return script;
  if (regle.portee === "shell") return shell;
  return !script;
}

/**
 * @param {{chemin: string, octets: Uint8Array}[]} fichiers chemins relatifs au dossier du Skill
 * @param {{chemins?: string[]}} [options] chemins écartés du téléchargement (node_modules…), vérifiés par les règles de chemin
 * @returns {{constats: Record<string, {ou: string, regle: string, niveau: "lire"|"eviter", id: string}[]>, inventaire: {fichiers: number, scripts: number, scriptsReseau: number, images: number, binaires: number, octets: number}, domaines: string[]}}
 */
export function scanner(fichiers, { chemins = [] } = {}) {
  const constats = Object.fromEntries(Object.keys(FAMILLES).map((f) => [f, []]));
  const inventaire = { fichiers: 0, scripts: 0, scriptsReseau: 0, images: 0, binaires: 0, octets: 0 };
  const domaines = new Set();
  const noter = (famille, ou, regle, niveau, id) => constats[famille].push({ ou, regle, niveau, id });

  // Règles de chemin : un constat par dossier (node_modules/ peut contenir
  // des milliers de fichiers).
  const vus = new Set();
  for (const chemin of [...fichiers.map((f) => f.chemin), ...chemins]) {
    for (const r of CHEMINS) {
      const m = chemin.match(r.rx);
      if (!m) continue;
      const ou = chemin.slice(0, m.index + m[0].length);
      if (vus.has(`${r.id} ${ou}`)) continue;
      vus.add(`${r.id} ${ou}`);
      noter(r.famille, ou, r.libelle, r.niveau, r.id);
    }
  }

  for (const { chemin, octets } of fichiers) {
    inventaire.fichiers += 1;
    inventaire.octets += octets.length;
    const ext = extension(chemin);
    if (EXT_IMAGE.has(ext) && ext !== ".svg") { inventaire.images += 1; continue; }
    if (AUDIO[ext] && commencePar(octets, AUDIO[ext])) { inventaire.images += 1; continue; }
    if (EXT_OFFICE.has(ext)) { noter("binaires", chemin, "document Office (macros non vérifiées)", "lire", "office"); continue; }
    const texte = EXT_PROGRAMME.has(ext) || EXT_ARCHIVE.has(ext) ? null : enTexte(octets);
    if (texte === null) {
      inventaire.binaires += 1;
      if (EXT_PROGRAMME.has(ext) || commencePar(octets, PROGRAMMES)) noter("binaires", chemin, "programme compilé", "eviter", "programme");
      else if (EXT_ARCHIVE.has(ext) || commencePar(octets, ARCHIVES)) noter("binaires", chemin, "archive non inspectée", "lire", "archive");
      else noter("binaires", chemin, "fichier binaire", "lire", "binaire");
      continue;
    }
    if (ext === ".svg") inventaire.images += 1;
    const script = EXT_SCRIPT.has(ext) || texte.startsWith("#!");
    const shell = EXT_SHELL.has(ext) || SHEBANG_SHELL.test(texte.slice(0, 120));
    if (script) inventaire.scripts += 1;
    let reseau = false;
    const lignes = texte.split(/\r?\n/);
    lignes.forEach((ligne, n) => {
      const ou = `${chemin}:${n + 1}`;
      const aVerifier = n === 0 ? ligne.replace(/^\ufeff/, "") : ligne;
      if (invisible(aVerifier)) {
        if (TAGS.test(aVerifier)) noter("invisible", ou, "texte caché (caractères « tags »)", "eviter", "tags");
        else if (script && BIDI.test(aVerifier)) noter("invisible", ou, "sens du texte inversé dans le code", "eviter", "bidi");
        else noter("invisible", ou, "texte invisible", "lire", "invisible");
      }
      for (const r of LIGNE) {
        if (concerne(r, script, shell) && r.rx.test(ligne)) {
          noter(r.famille, ou, r.libelle, r.niveau, r.id);
          if (r.famille === "reseau" && script) reseau = true;
        }
      }
      if (script && BLOC_ENCODE.test(ligne)) noter("dangereux", ou, "long bloc encodé", "eviter", "bloc-encode");
      if (!script) {
        for (const m of ligne.matchAll(BASE64)) {
          const clair = decoderBase64(m[0]);
          if (!clair) continue;
          const cachees = CONSIGNES.filter((r) => r.rx.test(clair));
          if (cachees.length) for (const r of cachees) noter("injection", ou, `${r.libelle} (dans un texte encodé)`, "eviter", `${r.id}-encode`);
          else noter("injection", ou, "texte encodé (base64)", "lire", "base64");
        }
      }
      for (const m of ligne.matchAll(ADRESSE)) {
        const hote = m[1].split(/[,;|*!@]/)[0].toLowerCase();
        // eslint-disable-next-line no-control-regex
        const trompeur = /[^\x00-\x7f]/.test(hote) ? /\.[^.\s]{2,}$/.test(hote) : /(^|\.)xn--/.test(hote);
        if (trompeur) { noter("injection", ou, "adresse au nom trompeur (caractères non latins)", "lire", "adresse-trompeuse"); continue; }
        const ascii = hote.match(/^[a-z0-9.-]+\.[a-z]{2,}/);
        if (ascii) domaines.add(ascii[0].replace(/\.$/, ""));
      }
    });
    for (const r of MULTI) {
      if (!concerne(r, script, shell)) continue;
      r.rx.lastIndex = 0;
      for (const m of texte.matchAll(r.rx)) {
        const n = texte.slice(0, m.index).split("\n").length;
        noter(r.famille, `${chemin}:${n}`, r.libelle, r.niveau, r.id);
      }
    }
    if (reseau) inventaire.scriptsReseau += 1;
  }
  return { constats, inventaire, domaines: [...domaines].sort() };
}

/** Synthèse : « rien à signaler », « à lire » ou « à éviter » (passages relus exclus). */
export function verdict(resultat) {
  let pire = 0;
  for (const liste of Object.values(resultat.constats)) for (const c of liste) if (!c.relu) pire = Math.max(pire, ORDRE[c.niveau] || 1);
  return ["rien à signaler", "à lire", "à éviter"][pire];
}

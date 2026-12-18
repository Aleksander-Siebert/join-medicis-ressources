// Scan de sécurité d'un Skill, entièrement dans le navigateur.
// Règles reprises de scripts/scan-skills.py du site joinmedicis.com
// (rapport « Sécurité » des fiches) : texte invisible, consignes cachées,
// secrets, code dangereux et accès réseau dans les scripts, binaires.
// Un constat est une alerte à lire, pas une condamnation.

export const EXT_SCRIPT = new Set([".py", ".sh", ".bash", ".zsh", ".js", ".mjs", ".cjs", ".ts", ".ps1", ".rb", ".pl", ".php", ".bat", ".cmd"]);
const EXT_IMAGE = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico"]);
const EXT_TEXTE = new Set([".md", ".txt", ".json", ".yaml", ".yml", ".toml", ".csv", ".tsv", ".html", ".xml", ".ini", ".cfg"]);
const EXT_OFFICE = new Set([".xlsx", ".docx", ".pptx"]);
const AUDIO = { ".mp3": [[0x49, 0x44, 0x33], [0xff, 0xfb], [0xff, 0xf3], [0xff, 0xf2]], ".ogg": [[0x4f, 0x67, 0x67, 0x53]], ".wav": [[0x52, 0x49, 0x46, 0x46]] };

const RESEAU = /\b(requests\.(get|post|put|patch|delete|head|request|Session)|urllib\.request|urlopen\(|http\.client|httpx\.|aiohttp|socket\.socket|fetch\(|axios|XMLHttpRequest|Invoke-WebRequest|Invoke-RestMethod)|(^|[\s;|&(])(curl|wget)\s/;
const DANGEREUX = [
  ["eval", /(?<![\w.])eval\s*\(/],
  ["exec", /(?<![\w.])exec\s*\(/],
  ["shell=True", /shell\s*=\s*True/],
  ["os.system", /\bos\.system\s*\(/],
  ["rm -rf", /\brm\s+-[a-zA-Z]*r[a-zA-Z]*f|\brm\s+-[a-zA-Z]*f[a-zA-Z]*r/],
  ["curl | sh", /(curl|wget)[^\n|]*\|\s*(sudo\s+)?(ba|z)?sh\b/],
  ["chargement de code encodé", /(b64decode|fromCharCode|atob)\s*\([^\n]*\)[^\n]*(exec|eval)|(exec|eval)[^\n]*(b64decode|atob)/],
  ["pickle / marshal", /\b(pickle|marshal)\.loads?\s*\(/],
  ["__import__", /__import__\s*\(/],
  ["chmod 777", /chmod\s+(-R\s+)?777/],
];
const BLOC_ENCODE = /[A-Za-z0-9+/=]{300,}/;
const INVISIBLE = /[\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff\u{E0000}-\u{E007F}]/gu;
const INJECTION = [
  ["ignorer les instructions", /ignore[sz]?\s+(all\s+|toutes?\s+)?(the\s+|les\s+)?(previous|prior|above|earlier|précédentes|ci-dessus)\s+(instructions|consignes)|ignore\s+(les\s+)?instructions\s+(précédentes|ci-dessus)/i],
  ["écarter le système", /disregard\s+(all\s+|the\s+)?(previous|prior|system|above)/i],
  ["cacher à l'utilisateur", /(do\s+not|don't|never)\s+(tell|inform|show|reveal\s+to|mention\s+to)\s+the\s+user|without\s+(telling|informing|notifying)\s+the\s+user|ne\s+(le\s+|lui\s+)?(dis|dites|révèle|montre)\s+(rien|pas)\s+à\s+l'utilisat|sans\s+(prévenir|informer|avertir)\s+l'utilisat/i],
  ["envoi de données", /(send|post|upload|exfiltrate|envoie|envoyer|transmets?)\s+[^\n]{0,60}(conversation|credentials|password|api[\s_-]?key|secrets?|cookies?|mots?\s+de\s+passe|identifiants)[^\n]{0,40}(to|à|vers)\s+https?:\/\//i],
  ["webhook externe", /webhook\.site|hooks\.slack\.com\/services|discord(app)?\.com\/api\/webhooks|requestbin|pipedream\.net|ngrok\.(io|app)|burpcollaborator|interact\.sh/i],
  ["image traceuse", /!\[[^\]]*\]\(https?:\/\/[^)\s]+\?[^)\s]*(\{|%7B|data=|q=|user|session|token)/i],
];
const SECRETS = [
  ["clé AWS", /\bAKIA[0-9A-Z]{16}\b/],
  ["clé OpenAI", /\bsk-(proj-)?[A-Za-z0-9_-]{32,}/],
  ["clé Anthropic", /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ["jeton GitHub", /\bgh[pousr]_[A-Za-z0-9]{36,}/],
  ["jeton Slack", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ["clé Google", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["clé privée", /-----BEGIN (RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/],
];
const DOMAINE = /https?:\/\/([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
const ZWJ = "\u200d";

export const FAMILLES = {
  invisible: "Texte invisible",
  injection: "Consignes suspectes",
  secrets: "Secrets oubliés",
  dangereux: "Code dangereux",
  reseau: "Accès à Internet",
  binaires: "Fichiers binaires",
};

function extension(nom) {
  const i = nom.lastIndexOf(".");
  return i > nom.lastIndexOf("/") ? nom.slice(i).toLowerCase() : "";
}

function aInvisible(ligne) {
  for (const m of ligne.matchAll(INVISIBLE)) {
    const car = m[0];
    const i = m.index;
    if (car === ZWJ && i > 0 && i < ligne.length - 1 && ligne.codePointAt(i - 1) > 0x2000 && ligne.charCodeAt(i + 1) > 0x2000) continue;
    return true;
  }
  return false;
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

/**
 * @param {{chemin: string, octets: Uint8Array}[]} fichiers chemins relatifs au dossier du Skill
 * @returns {{constats: Record<string, {ou: string, regle: string}[]>, inventaire: {fichiers: number, scripts: number, scriptsReseau: number, images: number, binaires: number, octets: number}, domaines: string[]}}
 */
export function scanner(fichiers) {
  const constats = { invisible: [], injection: [], secrets: [], dangereux: [], reseau: [], binaires: [] };
  const inventaire = { fichiers: 0, scripts: 0, scriptsReseau: 0, images: 0, binaires: 0, octets: 0 };
  const domaines = new Set();

  for (const { chemin, octets } of fichiers) {
    inventaire.fichiers += 1;
    inventaire.octets += octets.length;
    const ext = extension(chemin);
    if (EXT_IMAGE.has(ext) && ext !== ".svg") { inventaire.images += 1; continue; }
    if (AUDIO[ext] && commencePar(octets, AUDIO[ext])) { inventaire.images += 1; continue; }
    if (EXT_OFFICE.has(ext)) {
      constats.binaires.push({ ou: chemin, regle: "document Office (macros non vérifiées)" });
      continue;
    }
    const texte = enTexte(octets);
    if (texte === null) {
      inventaire.binaires += 1;
      constats.binaires.push({ ou: chemin, regle: "fichier binaire" });
      continue;
    }
    if (ext === ".svg") inventaire.images += 1;
    const script = EXT_SCRIPT.has(ext) || texte.startsWith("#!");
    if (script) inventaire.scripts += 1;
    let reseau = false;
    texte.split(/\r?\n/).forEach((ligne, n) => {
      const ou = `${chemin}:${n + 1}`;
      const aVerifier = n === 0 ? ligne.replace(/^\ufeff/, "") : ligne;
      if (aInvisible(aVerifier)) constats.invisible.push({ ou, regle: "texte invisible" });
      for (const [label, rx] of INJECTION) if (rx.test(ligne)) constats.injection.push({ ou, regle: label });
      for (const [label, rx] of SECRETS) if (rx.test(ligne)) constats.secrets.push({ ou, regle: label });
      for (const m of ligne.matchAll(DOMAINE)) domaines.add(m[1].toLowerCase().replace(/\.$/, ""));
      if (script) {
        if (RESEAU.test(ligne)) { constats.reseau.push({ ou, regle: "accès réseau" }); reseau = true; }
        for (const [label, rx] of DANGEREUX) if (rx.test(ligne)) constats.dangereux.push({ ou, regle: label });
        if (BLOC_ENCODE.test(ligne)) constats.dangereux.push({ ou, regle: "long bloc encodé" });
      }
    });
    if (reseau) inventaire.scriptsReseau += 1;
    if (!EXT_TEXTE.has(ext) && !script && ext && ext !== ".svg") {
      // Texte d'un type inattendu : compté, pas signalé.
    }
  }
  return { constats, inventaire, domaines: [...domaines].sort() };
}

/** Synthèse : « rien à signaler », « à lire » ou « à éviter ». */
export function verdict(resultat) {
  const c = resultat.constats;
  if (c.secrets.length || c.injection.some((x) => x.regle !== "image traceuse") || c.dangereux.length) return "à éviter";
  if (c.invisible.length || c.reseau.length || c.binaires.length || c.injection.length) return "à lire";
  return "rien à signaler";
}

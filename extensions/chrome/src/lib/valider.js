// Contrôles de forme avant de construire le paquet : spécification Agent
// Skills (agentskills.io) et règles d'import des IA, lues aux pages
// officielles (dates dans src/donnees/ia.js).

import { nombre } from "./texte.js";
import { filtrerPourIA } from "./formats.js";

const NOM_VALIDE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Nom conforme proposé à partir d'un nom quelconque. */
export function normaliserNom(nom) {
  return (nom || "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64)
    .replace(/-$/, "");
}

function constat(niveau, code, message) {
  return { niveau, code, message };
}

/**
 * @param {object} p
 * @param {{present: boolean, data: Record<string,string>, erreur: string|null, corps: string}} p.frontmatter
 * @param {string} p.dossier nom du dossier du Skill (dernier segment)
 * @param {{path: string, size: number}[]} p.fichiers
 * @param {string[]} p.imbriques autres SKILL.md sous le dossier
 * @param {string[]} p.liens liens symboliques
 * @param {string} p.racine chemin du dossier du Skill dans le dépôt
 * @param {boolean} [p.routeur] routeur d'un pack (voir decouvrir.js)
 * @returns {{constats: {niveau: "bloquant"|"attention"|"info", code: string, message: string}[], nomFinal: string|null, renommerDansSkillMd: boolean}}
 */
export function valider({ frontmatter, dossier, fichiers, imbriques = [], liens = [], racine = "", routeur = false }) {
  const c = [];
  if (routeur) {
    c.push(constat("bloquant", "routeur-de-pack",
      "Ce SKILL.md est le sommaire d'un pack : seul, il ne marche pas. Télécharge le ZIP complet du pack depuis sa page (README du dépôt), ou choisis un des Skills du pack."));
  }
  let nomFinal = null;
  let renommerDansSkillMd = false;

  if (frontmatter.erreur) c.push(constat("bloquant", "entete", `En-tête du SKILL.md illisible : ${frontmatter.erreur}.`));
  else if (!frontmatter.present) c.push(constat("bloquant", "entete", "Le SKILL.md n'a pas d'en-tête (--- name, description ---)."));

  const nom = (frontmatter.data.name || "").trim();
  const description = (frontmatter.data.description || "").trim();

  if (!nom) {
    const propose = normaliserNom(dossier);
    if (propose) {
      nomFinal = propose;
      renommerDansSkillMd = true;
      c.push(constat("attention", "nom-absent", `Champ name absent : le paquet utilisera « ${propose} », tiré du nom du dossier.`));
    } else {
      c.push(constat("bloquant", "nom-absent", "Champ name absent et nom de dossier inutilisable."));
    }
  } else if (!NOM_VALIDE.test(nom) || nom.length > 64) {
    const propose = normaliserNom(nom);
    if (propose) {
      nomFinal = propose;
      renommerDansSkillMd = true;
      c.push(constat("attention", "nom-invalide",
        `Le nom « ${nom} » n'est pas accepté par les IA (minuscules, chiffres et tirets, 64 caractères au plus). Corrigé en « ${propose} » dans le paquet.`));
    } else {
      c.push(constat("bloquant", "nom-invalide", `Le nom « ${nom} » ne peut pas être corrigé automatiquement.`));
    }
  } else {
    nomFinal = nom;
  }
  if (nomFinal && nomFinal !== dossier) {
    c.push(constat("info", "dossier-renomme",
      `Dans le paquet, le dossier s'appelle « ${nomFinal} » (Claude exige le même nom que le champ name).`));
  }

  if (!description) c.push(constat("bloquant", "description-absente", "Champ description absent : les IA refusent le Skill."));
  else if (description.length > 1024) {
    c.push(constat("bloquant", "description-longue",
      `Description de ${description.length} caractères : 1 024 au plus.`));
  }
  const compat = frontmatter.data.compatibility;
  if (compat && compat.length > 500) {
    c.push(constat("attention", "compatibility", `Champ compatibility de ${compat.length} caractères : 500 au plus.`));
  }

  if (imbriques.length) {
    c.push(constat("bloquant", "plusieurs-skillmd",
      `${imbriques.length + 1} fichiers SKILL.md dans ce dossier (${imbriques.slice(0, 3).join(", ")}…) : les IA n'en acceptent qu'un par Skill. Choisis un sous-dossier.`));
  }
  if (liens.length) {
    c.push(constat("attention", "liens-symboliques",
      `${nombre(liens.length, "lien symbolique ignoré", "liens symboliques ignorés")} : ${liens.slice(0, 3).join(", ")}.`));
  }

  // Fichiers cités par le SKILL.md mais absents du dossier.
  const presents = new Set(fichiers.map((f) => (racine ? f.path.slice(racine.length + 1) : f.path)));
  const cites = new Set();
  for (const m of frontmatter.corps.matchAll(/\]\((?!https?:|mailto:|#)([^)\s]+)\)|`((?:references|scripts|assets|templates|modules|commun)\/[^`\s]+)`/g)) {
    const cible = (m[1] || m[2] || "").replace(/^\.\//, "").split("#")[0];
    if (cible && !cible.startsWith("/") && !cible.startsWith("../")) cites.add(cible);
  }
  const manquants = [...cites].filter((p) => !presents.has(p) && ![...presents].some((x) => x.startsWith(`${p.replace(/\/$/, "")}/`)));
  if (manquants.length) {
    c.push(constat("attention", "fichiers-cites-absents",
      `Le SKILL.md cite ${nombre(manquants.length, "fichier absent", "fichiers absents")} du dossier (${manquants.slice(0, 3).join(", ")}) : le Skill risque de ne pas marcher seul.`));
  }

  return { constats: c, nomFinal, renommerDansSkillMd };
}

/**
 * Limites propres à une IA (data/ia.json).
 * @param {{octets: number, fichiers: number, scriptsReseau: number}} paquet
 * @param {{limites?: {octets?: number, fichiers?: number}, seuils?: {fichiers?: number}, scripts?: string, nom: string}} ia
 */
export function verifierPourIA(paquet, ia) {
  const c = [];
  const lim = ia.limites || {};
  let fichiers = paquet.fichiers;
  let octets = paquet.octets;
  if (ia.formats && paquet.liste) {
    const { garde, ecartes } = filtrerPourIA(paquet.liste, ia);
    if (ecartes.length) {
      const types = new Map();
      for (const x of ecartes) {
        const t = (x.chemin.match(/\.([a-z0-9]+)$/i)?.[1] || "sans extension").toLowerCase();
        types.set(t, (types.get(t) || 0) + 1);
      }
      const detail = [...types].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t, n]) => `${n} .${t}`).join(", ").replace(/\.sans extension/, "sans extension");
      c.push(constat("attention", "types-refuses",
        `${ia.nom} n'accepte pas ${nombre(ecartes.length, "fichier", "fichiers")} de ce Skill (${detail}${types.size > 4 ? "…" : ""}) : ils sont retirés du ZIP pour ${ia.nom}, et la partie du Skill qui s'en sert ne marchera pas.`));
    }
    fichiers = garde.length;
    octets = garde.reduce((s, x) => s + x.taille, 0);
  }
  if (lim.octets && octets > lim.octets) {
    c.push(constat("bloquant", "taille", `${ia.nom} : ${mo(octets)} pour ${mo(lim.octets)} au plus.`));
  }
  if (lim.fichiers && fichiers > lim.fichiers) {
    c.push(constat("bloquant", "nombre-fichiers", `${ia.nom} : ${fichiers} fichiers pour ${lim.fichiers} au plus.`));
  }
  // Seuil constaté mais non publié par l'IA : on avertit, le ZIP complet
  // reste téléchargeable, avec une version réduite en secours.
  const seuil = ia.seuils?.fichiers;
  if (seuil && fichiers > seuil) {
    c.push(constat("attention", "fichiers-nombreux",
      `${fichiers} fichiers : ${ia.nom} ne publie pas de limite, mais Join Médicis a relevé un refus au-delà de ${seuil} fichiers (octobre 2026). Le ZIP complet est proposé ; si ${ia.nom} le refuse, prends la version réduite.`));
  }
  if (ia.scripts === "sans-internet" && paquet.scriptsReseau > 0) {
    c.push(constat("attention", "scripts-reseau",
      `${ia.nom} n'exécute pas les scripts qui accèdent à Internet : ${nombre(paquet.scriptsReseau, "script concerné", "scripts concernés")}.`));
  }
  if (ia.scripts === "non-documente" && paquet.scripts > 0) {
    c.push(constat("info", "scripts-inconnus", `${ia.nom} ne documente pas l'exécution des scripts : ${nombre(paquet.scripts, "script")} dans le Skill.`));
  }
  return c;
}

function mo(octets) {
  return `${(octets / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}

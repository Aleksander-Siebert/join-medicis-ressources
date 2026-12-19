// Contrôles de forme avant de construire le paquet : spécification Agent
// Skills (agentskills.io) et règles d'import des IA, lues aux pages
// officielles (dates dans src/donnees/ia.js).

import { t } from "./langue.js";
import { filtrerPourIA, reduire } from "./formats.js";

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
    c.push(constat("bloquant", "routeur-de-pack", t("c.routeur")));
  }
  let nomFinal = null;
  let renommerDansSkillMd = false;

  if (frontmatter.erreur) c.push(constat("bloquant", "entete", t("c.enteteIllisible", frontmatter.erreur)));
  else if (!frontmatter.present) c.push(constat("bloquant", "entete", t("c.sansEntete")));

  const nom = (frontmatter.data.name || "").trim();
  const description = (frontmatter.data.description || "").trim();

  if (!nom) {
    const propose = normaliserNom(dossier);
    if (propose) {
      nomFinal = propose;
      renommerDansSkillMd = true;
      c.push(constat("attention", "nom-absent", t("c.nomTire", propose)));
    } else {
      c.push(constat("bloquant", "nom-absent", t("c.nomAbsent")));
    }
  } else if (!NOM_VALIDE.test(nom) || nom.length > 64) {
    const propose = normaliserNom(nom);
    if (propose) {
      nomFinal = propose;
      renommerDansSkillMd = true;
      c.push(constat("attention", "nom-invalide", t("c.nomCorrige", nom, propose)));
    } else {
      c.push(constat("bloquant", "nom-invalide", t("c.nomIncorrigible", nom)));
    }
  } else {
    nomFinal = nom;
  }
  if (nomFinal && nomFinal !== dossier) {
    c.push(constat("info", "dossier-renomme", t("c.dossierRenomme", nomFinal)));
  }

  if (!description) c.push(constat("bloquant", "description-absente", t("c.sansDescription")));
  else if (description.length > 1024) {
    c.push(constat("bloquant", "description-longue", t("c.descriptionLongue", description.length)));
  }
  const compat = frontmatter.data.compatibility;
  if (compat && compat.length > 500) {
    c.push(constat("attention", "compatibility", t("c.compatibility", compat.length)));
  }

  if (imbriques.length) {
    c.push(constat("bloquant", "plusieurs-skillmd", t("c.plusieurs", imbriques.length + 1, imbriques.slice(0, 3).join(", "))));
  }
  if (liens.length) {
    c.push(constat("attention", "liens-symboliques", t("c.liens", liens.length, liens.slice(0, 3).join(", "))));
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
    c.push(constat("attention", "fichiers-cites-absents", t("c.citesAbsents", manquants.length, manquants.slice(0, 3).join(", "))));
  }

  return { constats: c, nomFinal, renommerDansSkillMd };
}

/**
 * Limites propres à une IA (src/donnees/ia.js).
 * @param {{octets: number, fichiers: number, scriptsReseau: number}} paquet
 * @param {{limites?: {octets?: number, fichiers?: number}, seuils?: {fichiers?: number}, scripts?: string, nom: string}} ia
 */
export function verifierPourIA(paquet, ia) {
  const c = [];
  const lim = ia.limites || {};
  let fichiers = paquet.fichiers;
  let octets = paquet.octets;
  let liste = paquet.liste || null;
  if (ia.formats && paquet.liste) {
    const { garde, ecartes } = filtrerPourIA(paquet.liste, ia);
    liste = garde;
    if (ecartes.length) {
      const types = new Map();
      for (const x of ecartes) {
        const type = (x.chemin.match(/\.([a-z0-9]+)$/i)?.[1] || "").toLowerCase();
        types.set(type, (types.get(type) || 0) + 1);
      }
      const detail = [...types].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([type, n]) => (type ? `${n} .${type}` : `${n} ${t("c.sansExtension")}`)).join(", ");
      c.push(constat("attention", "types-refuses", t("c.typesRefuses", ia.nom, ecartes.length, `${detail}${types.size > 4 ? "…" : ""}`)));
    }
    fichiers = garde.length;
    octets = garde.reduce((s, x) => s + x.taille, 0);
  }
  if (lim.octets && octets > lim.octets) {
    c.push(constat("bloquant", "taille", t("c.taille", ia.nom, mo(octets), mo(lim.octets))));
  }
  if (lim.fichiers && fichiers > lim.fichiers) {
    c.push(constat("bloquant", "nombre-fichiers", t("c.nombreFichiers", ia.nom, fichiers, lim.fichiers)));
  }
  // Seuil constaté mais non publié par l'IA : on avertit, le ZIP complet
  // reste téléchargeable, avec une version réduite en secours.
  const seuil = ia.seuils?.fichiers;
  if (seuil && fichiers > seuil) {
    // Même calcul que la version réduite du panneau (paquet.js, fichiersPourIA).
    const r = liste ? reduire(liste, seuil) : null;
    const reductionPossible = Boolean(r?.suffit && r.parDossier.length);
    c.push(constat("attention", "fichiers-nombreux",
      t(reductionPossible ? "c.fichiersNombreux" : "c.fichiersNombreuxSansReduction", ia.nom, fichiers, seuil)));
  }
  if (ia.scripts === "sans-internet" && paquet.scriptsReseau > 0) {
    c.push(constat("attention", "scripts-reseau", t("c.scriptsReseau", ia.nom, paquet.scriptsReseau)));
  }
  if (ia.scripts === "non-documente" && paquet.scripts > 0) {
    c.push(constat("info", "scripts-inconnus", t("c.scriptsInconnus", ia.nom, paquet.scripts)));
  }
  return c;
}

function mo(octets) {
  return t("mo", octets / 1024 / 1024);
}

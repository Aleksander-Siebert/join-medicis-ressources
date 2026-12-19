// Langue de l'interface : français ou anglais. Par défaut, celle du
// navigateur (français si elle commence par « fr », anglais sinon) ;
// l'utilisateur peut la changer dans « Réglages ». Les bibliothèques
// parlent français tant qu'on ne leur dit rien (tests).

import { TEXTES, FAMILLES_EN, REGLES_EN } from "../donnees/textes.js";

export const LANGUES = ["fr", "en"];
let courante = "fr";

export function choisirLangue(code) {
  courante = LANGUES.includes(code) ? code : "fr";
  return courante;
}

export function langue() {
  return courante;
}

/** Langue de l'interface pour un code de navigateur (« fr-FR », « en-US »…). */
export function detecter(code) {
  return /^fr\b/i.test(code || "") ? "fr" : "en";
}

/** Texte d'une clé, avec ses valeurs s'il en prend. */
export function t(cle, ...valeurs) {
  const v = TEXTES[courante][cle] ?? TEXTES.fr[cle];
  if (v === undefined) throw new Error(`Texte manquant : ${cle}`);
  return typeof v === "function" ? v(...valeurs) : v;
}

/** Valeur d'une donnée bilingue ({fr, en}) ou simple. */
export function choisir(valeur) {
  if (valeur && typeof valeur === "object" && !Array.isArray(valeur) && "fr" in valeur) return valeur[courante] ?? valeur.fr;
  return valeur;
}

/** Titre d'une famille du scan. */
export function titreFamille(id, francais) {
  return courante === "en" ? FAMILLES_EN[id] || francais : francais;
}

/** Libellé d'un constat du scan (règle partagée avec le site, ou contrôle du code). */
export function libelleRegle(constat) {
  if (courante !== "en") return constat.regle;
  if (REGLES_EN[constat.id]) return REGLES_EN[constat.id];
  const base = constat.id?.endsWith("-encode") ? constat.id.slice(0, -"-encode".length) : null;
  if (base && REGLES_EN[base]) return `${REGLES_EN[base]} ${REGLES_EN.encode}`;
  return constat.regle;
}

/** Paramètres régionaux pour les dates et les nombres. */
export function regional() {
  return courante === "en" ? "en-US" : "fr-FR";
}

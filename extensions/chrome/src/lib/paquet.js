// Assemble un Skill prêt à importer : télécharge ses fichiers à un commit
// figé, contrôle, scanne, puis construit le ZIP (dossier du Skill en tête,
// nommé comme le champ name, ce qu'exigent Claude, Gemini et ChatGPT).

import { lireFrontmatter, remplacerNom } from "./frontmatter.js";
import { scanner, verdict } from "./scanner.js";
import { valider } from "./valider.js";
import { creerZip, sha256 } from "./zip.js";
import { alleger, SEUIL_ALLEGEMENT } from "./allegement.js";
import { filtrerPourIA, reduire, estTexte } from "./formats.js";
import { trouverRelu, appliquerRelectures } from "./relus.js";
import { t } from "./langue.js";
import { paquetsInstalles } from "./paquets.js";

// Jamais dans un paquet : métadonnées de dépôt et manifeste de plugin
// (claude.ai refuse le manifeste de plugin).
const EXCLUS = [/(^|\/)\.git\//, /(^|\/)\.github\//, /(^|\/)\.claude-plugin\//, /(^|\/)\.DS_Store$/, /(^|\/)__pycache__\//];
export const PLAFOND = { fichiers: 600, octets: 150 * 1024 * 1024 };
const TELECHARGEMENTS_SIMULTANES = 6;

/**
 * Fichiers du ZIP pour une IA : le Skill entier, moins les types qu'elle
 * refuse ; au-delà de son nombre maximal de fichiers, version réduite si
 * l'IA le prévoit (`reduire` dans src/donnees/ia.js) et si elle suffit.
 */
export function fichiersPourIA(resultat, ia) {
  const { garde, ecartes } = filtrerPourIA(resultat.paquet.liste, ia);
  const max = ia.limites?.fichiers;
  if (!ia.reduire || !max || garde.length <= max) return { garde, ecartes, reduction: null };
  const reduction = reduire(garde, max);
  if (!reduction.suffit) return { garde, ecartes, reduction: null };
  return { garde: reduction.garde, ecartes: [...ecartes, ...reduction.ecartes], reduction };
}

/** ZIP pour une IA : celui du Skill entier, ou sa version filtrée ou réduite. */
export async function zipPourIA(resultat, ia) {
  const { garde, ecartes } = fichiersPourIA(resultat, ia);
  if (!ecartes.length) return { zip: resultat.zip, empreinte: resultat.empreinte, fichiers: garde.length };
  const gardes = new Set(garde.map((x) => x.chemin));
  const contenu = resultat.entrees.filter((e) => gardes.has(e.chemin)).map((e) => ({ chemin: `${resultat.nom}/${e.chemin}`, octets: e.octets }));
  const zip = await creerZip(contenu);
  return { zip, empreinte: await sha256(zip), fichiers: contenu.length };
}

/**
 * @param {object} p
 * @param {ReturnType<import("./github.js").creerGitHub>} p.github
 * @param {{owner: string, repo: string}} p.adresse
 * @param {string} p.sha commit figé
 * @param {ReturnType<import("./decouvrir.js").decouvrir>[number]} p.skill
 * @param {(fait: number, total: number) => void} [p.progression]
 */
export async function preparer({ github, adresse, sha, skill, progression = () => {} }) {
  const prefixe = skill.dossier ? `${skill.dossier}/` : "";
  const octetsDe = (liste) => liste.reduce((s, f) => s + (f.size || 0), 0);
  const mo = (o) => Math.max(1, Math.round(o / 1024 / 1024));
  let aPrendre = skill.fichiers.filter((f) => !EXCLUS.some((rx) => rx.test(f.path.slice(prefixe.length))));
  let ecartes = skill.fichiers.length - aPrendre.length;
  let allegement = null;
  let skillMdLu = null;

  // Gros dossier (souvent un Skill à la racine d'un dépôt de code) : on ne
  // garde que ce qui fait le Skill, d'après son SKILL.md.
  if (aPrendre.length > SEUIL_ALLEGEMENT.fichiers || octetsDe(aPrendre) > SEUIL_ALLEGEMENT.octets) {
    const entree = aPrendre.find((f) => f.path === skill.skillMd);
    skillMdLu = await github.fichier(adresse.owner, adresse.repo, sha, skill.skillMd);
    const relatifs = aPrendre.map((f) => ({ path: f.path.slice(prefixe.length), size: f.size, complet: f.path }));
    const { garde, parDossier } = alleger(relatifs, new TextDecoder().decode(skillMdLu));
    if (!garde.some((f) => f.complet === entree?.path)) garde.unshift({ path: "SKILL.md", size: entree?.size || 0, complet: skill.skillMd });
    // Tout fait partie du Skill (ex. 260 effets sonores dans assets/) : rien
    // à alléger, le dossier est pris en entier.
    if (garde.length < aPrendre.length) {
      allegement = { avant: aPrendre.length, octetsAvant: octetsDe(aPrendre), apres: garde.length, parDossier };
      ecartes += aPrendre.length - garde.length;
      aPrendre = garde.map((f) => ({ path: f.complet, size: f.size }));
    }
  }
  const octetsPrevus = octetsDe(aPrendre);
  if (aPrendre.length > PLAFOND.fichiers || octetsPrevus > PLAFOND.octets) {
    return {
      ok: false,
      raison: t(allegement ? "paquet.tropGrosAllege" : "paquet.tropGros", aPrendre.length, mo(octetsPrevus)),
    };
  }

  // Téléchargement par quelques requêtes en parallèle, dans l'ordre d'origine.
  const fichiers = new Array(aPrendre.length);
  let fait = 0;
  let suivant = 0;
  const telecharger = async () => {
    while (suivant < aPrendre.length) {
      const i = suivant;
      suivant += 1;
      const f = aPrendre[i];
      const octets = f.path === skill.skillMd && skillMdLu ? skillMdLu : await github.fichier(adresse.owner, adresse.repo, sha, f.path);
      fichiers[i] = { chemin: f.path.slice(prefixe.length), octets };
      fait += 1;
      progression(fait, aPrendre.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(TELECHARGEMENTS_SIMULTANES, aPrendre.length) }, telecharger));

  const skillMd = fichiers.find((f) => f.chemin.toLowerCase() === "skill.md");
  const texteSkill = new TextDecoder().decode(skillMd.octets);
  const frontmatter = lireFrontmatter(texteSkill);
  const dossierNom = skill.dossier ? skill.dossier.slice(skill.dossier.lastIndexOf("/") + 1) : adresse.repo;
  const controle = valider({
    frontmatter,
    dossier: dossierNom,
    fichiers: allegement ? aPrendre : skill.fichiers,
    imbriques: allegement ? skill.imbriques.filter((p) => aPrendre.some((f) => f.path === p)) : skill.imbriques,
    liens: skill.liens,
    racine: skill.dossier,
    routeur: skill.routeur,
  });
  const scan = scanner(fichiers, { chemins: (skill.embarques || []).map((p) => p.slice(prefixe.length)) });
  // Skill de la bibliothèque Join Médicis, dans la version relue : les
  // passages déjà relus sont marqués. Un Skill externe modifié depuis sa
  // relecture garde toutes ses alertes.
  const relu = trouverRelu({ owner: adresse.owner, repo: adresse.repo, dossier: skill.dossier, sha });
  const relus = relu?.versionRelue ? appliquerRelectures(scan, skill.dossier) : 0;

  let zip = null;
  let empreinte = null;
  const bloque = controle.constats.some((c) => c.niveau === "bloquant");
  const texteFinal = controle.renommerDansSkillMd && controle.nomFinal ? remplacerNom(texteSkill, controle.nomFinal) : texteSkill;
  // Entrées du ZIP, relatives au dossier du Skill ; SKILL.md garde son nom
  // canonique et vient en tête.
  const entrees = fichiers.map((f) => (f === skillMd ? { chemin: "SKILL.md", octets: new TextEncoder().encode(texteFinal) } : { chemin: f.chemin, octets: f.octets }));
  entrees.sort((a, b) => (a.chemin === "SKILL.md" ? -1 : b.chemin === "SKILL.md" ? 1 : a.chemin.localeCompare(b.chemin)));
  if (!bloque) {
    const nom = controle.nomFinal;
    zip = await creerZip(entrees.map((e) => ({ chemin: `${nom}/${e.chemin}`, octets: e.octets })));
    empreinte = await sha256(zip);
  }

  return {
    ok: !bloque,
    nom: controle.nomFinal,
    description: frontmatter.data.description || "",
    licence: frontmatter.data.license || null,
    outilsPreautorises: frontmatter.data["allowed-tools"] || null,
    controle,
    scan,
    verdict: verdict(scan),
    relus,
    ecartes,
    allegement,
    zip,
    empreinte,
    texteSkill: texteFinal,
    entrees,
    paquets: paquetsInstalles(entrees.filter((e) => estTexte(e.octets)).map((e) => ({ chemin: e.chemin, texte: new TextDecoder().decode(e.octets) }))),
    paquet: {
      octets: zip ? zip.length : 0,
      fichiers: fichiers.length,
      liste: entrees.map((e) => ({ chemin: e.chemin, taille: e.octets.length, texte: estTexte(e.octets) })),
      scripts: scan.inventaire.scripts,
      scriptsReseau: scan.inventaire.scriptsReseau,
    },
  };
}

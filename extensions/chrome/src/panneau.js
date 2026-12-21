// Panneau latéral : lit l'onglet GitHub actif, trouve les Skills, scanne,
// construit le ZIP et guide l'import. Tout se passe dans le navigateur :
// seuls GitHub (API et fichiers bruts) sont contactés.
// Aucun contenu venu d'un dépôt n'est inséré en HTML : textContent partout.

import { lireAdresse, creerGitHub } from "./lib/github.js";
import { decouvrir, selectionner } from "./lib/decouvrir.js";
import { lireFrontmatter } from "./lib/frontmatter.js";
import { preparer, zipPourIA } from "./lib/paquet.js";
import { commande, demande, nomFichier, systeme } from "./lib/claude-code.js";
import { promptRelecture, adresseRelecture } from "./lib/relecture.js";
import { estTexte } from "./lib/formats.js";
import { verifierPourIA } from "./lib/valider.js";
import { grouper, meilleur, libelleOutil } from "./lib/versions.js";
import { FAMILLES } from "./lib/scanner.js";
import { IA, VERIFIE_LE, GUIDE, BIBLIOTHEQUE, RETOURS, CONTACT } from "./donnees/ia.js";
import { t, choisirLangue, detecter, langue, choisir, titreFamille, libelleRegle, regional } from "./lib/langue.js";
import { trouverRelu } from "./lib/relus.js";

const $ = (id) => document.getElementById(id);
const ETATS = ["etat-hors-github", "etat-chargement", "etat-erreur", "etat-liste", "etat-rapport"];

let session = nouvelleSession();
let iaId = "claude"; // dernière IA choisie, gardée d'un dépôt à l'autre

function nouvelleSession(cle = null) {
  return {
    cle, adresse: null, resolution: null, github: null, tronque: false,
    skills: [], nbSkills: 0, affiches: [], horsDossier: false, // Skills de la liste affichée
    groupe: null, skill: null, versionManuelle: false, resultat: null, ia: null, bloqueIA: false,
    cache: new Map(), // résultats déjà calculés, par SKILL.md
  };
}
let chargementEnCours = null;

function montrer(id) {
  for (const e of ETATS) $(e).hidden = e !== id;
}

function el(tag, props = {}, ...enfants) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "texte") n.textContent = v;
    else if (k === "classe") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const e of enfants) if (e) n.append(e);
  return n;
}

// Espaces insécables de la typographie française (« », : ; ! ?) : évite
// qu'un guillemet ou un deux-points se retrouve seul en début de ligne.
function insecables(texte) {
  if (langue() !== "fr") return texte;
  return texte.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»").replace(/ ([:;!?])/g, "\u00a0$1");
}

// Une date seule (« 2026-12-19 ») est lue en UTC par JavaScript : on
// l'affiche en UTC pour ne pas reculer d'un jour à l'ouest de Greenwich.
// Un horodatage complet (date d'un commit) reste à l'heure locale.
function dateTexte(iso, mois) {
  if (!iso) return "";
  const jourSeul = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  return new Date(iso).toLocaleDateString(regional(), { day: "numeric", month: mois, year: "numeric", ...(jourSeul ? { timeZone: "UTC" } : {}) });
}
const dateLongue = (iso) => dateTexte(iso, "long");
const dateCourte = (iso) => dateTexte(iso, "short");

const compact = (n) => new Intl.NumberFormat(regional(), { notation: "compact", maximumFractionDigits: 1 }).format(n);

/** Textes fixes de la page (attributs data-t et data-t-aria-label). */
function traduirePage() {
  document.documentElement.lang = langue();
  for (const n of document.querySelectorAll("[data-t]")) n.textContent = insecables(t(n.dataset.t));
  for (const n of document.querySelectorAll("[data-t-aria-label]")) n.setAttribute("aria-label", t(n.dataset.tAriaLabel));
  for (const n of document.querySelectorAll("[data-t-title]")) n.setAttribute("title", t(n.dataset.tTitle));
}

/** Thème clair ou sombre (choix gardé dans ce navigateur, clair par défaut). */
function appliquerTheme(theme) {
  const sombre = theme === "sombre";
  document.documentElement.dataset.theme = sombre ? "sombre" : "clair";
  for (const b of document.querySelectorAll(".interrupteur button")) b.setAttribute("aria-checked", String(b.dataset.choix === (sombre ? "sombre" : "clair")));
}

const logoIA = (ia) => el("img", { src: `logos/${ia.id}.svg`, alt: "", width: "20", height: "20", classe: `logo-${ia.id}` });

/** Badge « Relu par Join Médicis » d'un Skill, ou null. */
function badgeRelu(skill) {
  const { adresse, resolution } = session;
  const relu = trouverRelu({ owner: adresse.owner, repo: adresse.repo, dossier: skill.dossier, sha: resolution.sha });
  if (!relu) return null;
  return {
    relu,
    lien: el("a", {
      classe: "badge-relu", href: relu.fiche || BIBLIOTHEQUE, target: "_blank", rel: "noopener",
      texte: t(relu.joinMedicis ? "relu.joinMedicis" : "relu.relu"),
      title: t(relu.fiche ? "relu.fiche" : "relu.bibliotheque"),
    }),
  };
}

async function lireStockage(cle) {
  try { return (await chrome.storage.local.get(cle))[cle]; } catch { return undefined; }
}
async function ecrireStockage(cle, valeur) {
  try { await chrome.storage.local.set({ [cle]: valeur }); } catch { /* stockage indisponible : sans effet */ }
}

async function urlCourante() {
  const param = new URLSearchParams(location.search).get("url");
  if (param) return param;
  try {
    const [onglet] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    return onglet?.url || "";
  } catch {
    return "";
  }
}

function erreur(message) {
  $("texte-erreur").textContent = message;
  montrer("etat-erreur");
}

// --- Chargement de la page GitHub ---------------------------------------

async function charger(force = false) {
  const url = await urlCourante();
  const adresse = lireAdresse(url);
  if (!adresse) {
    // Onglet hors GitHub, souvent l'IA où l'on importe le ZIP : on garde
    // le rapport et les étapes à l'écran.
    if (!session.cle) montrer("etat-hors-github");
    return;
  }
  const cle = `${adresse.owner}/${adresse.repo}/${adresse.type}/${adresse.reste.join("/")}`;
  if (!force && cle === session.cle) return;
  session = { ...nouvelleSession(cle), adresse };
  $("texte-chargement").textContent = t("chargement.lecture", `${adresse.owner}/${adresse.repo}`);
  $("barre").hidden = true;
  montrer("etat-chargement");
  try {
    const github = creerGitHub({ jeton: (await lireStockage("jeton")) || "" });
    const resolution = await github.resoudre(adresse);
    const { entrees, tronque } = await github.arbre(adresse.owner, adresse.repo, resolution.sha);
    if (session.cle !== cle) return; // l'utilisateur a changé de page entre-temps
    const skills = decouvrir(entrees, adresse.repo);
    session = { ...session, github, resolution, skills, tronque, nbSkills: grouper(skills).groupes.length };
    if (!skills.length) {
      erreur(t(tronque ? "erreur.tropGros" : "erreur.pasDeSkill"));
      return;
    }
    const choix = selectionner(skills, resolution.chemin);
    if (choix.mode === "un") {
      // Dossier ouvert à la main : on respecte cet exemplaire.
      const skill = choix.skills[0];
      await analyser(skill, { groupe: groupeDe(skill), manuel: true });
    } else {
      const affiches = choix.skills.length ? choix.skills : skills;
      const { groupes } = grouper(affiches);
      if (groupes.length === 1 && choix.skills.length) {
        // Un seul Skill ici (éventuellement en plusieurs variantes) : rapport
        // direct. Les autres variantes du dépôt restent au choix ; dans un
        // sous-dossier (ex. .claude/), sa variante est respectée.
        const choisi = meilleur(groupes[0].exemplaires, iaId);
        await analyser(choisi, { groupe: groupeDe(choisi), manuel: Boolean(resolution.chemin) });
      } else {
        await afficherListe(affiches, !choix.skills.length);
      }
    }
  } catch (e) {
    if (session.cle === cle) erreur(e.message || t("erreur.inattendue"));
  }
}

// --- Liste des Skills d'un dépôt ------------------------------------------

/** Groupe (exemplaires du même Skill) qui contient ce Skill. */
function groupeDe(skill) {
  const { groupes } = grouper(session.skills);
  return groupes.find((g) => g.exemplaires.includes(skill)) || { cle: skill.dossier, nom: skill.nom, exemplaires: [skill] };
}

function resumeOutils(exemplaires) {
  const libelles = [...new Set(exemplaires.map((s) => libelleOutil(s.dossier) || t("outil.dossierDuDepot")))];
  return libelles.length > 4 ? `${libelles.slice(0, 4).join(", ")}…` : libelles.join(", ");
}

async function afficherListe(skills, horsDossier) {
  session.affiches = skills;
  session.horsDossier = horsDossier;
  session.skill = null;
  const { adresse } = session;
  const { groupes, tests } = grouper(skills);
  const exemplaires = groupes.reduce((n, g) => n + g.exemplaires.length, 0);
  $("nom-depot").textContent = `${adresse.owner}/${adresse.repo}`;
  const etoiles = session.resolution.etoiles;
  $("etoiles-depot").hidden = !etoiles;
  $("etoiles-depot").textContent = etoiles == null ? "" : `★ ${compact(etoiles)}`;
  $("resume-liste").textContent = insecables(t(horsDossier ? "liste.aucunIci" : "liste.dansDepot", groupes.length)
    + (session.tronque ? t("liste.partielle") : "")
    + t("liste.choisis"));
  $("details-liste").textContent = insecables([
    exemplaires > groupes.length ? t("liste.variantes") : "",
    tests ? t("liste.tests", tests) : "",
  ].filter(Boolean).join(" "));
  const ul = $("liste-skills");
  ul.replaceChildren();
  const descriptions = new Map();
  const aLire = [];
  for (const g of groupes) {
    const choisi = meilleur(g.exemplaires, iaId);
    const routeur = choisi.routeur;
    const desc = el("span", { classe: "desc", texte: routeur ? insecables(t("liste.sommaire")) : "" });
    if (!routeur) { descriptions.set(choisi, desc); aLire.push(choisi); }
    const badge = badgeRelu(choisi);
    ul.append(el("li", {},
      el("button", { type: "button", onclick: () => analyser(choisi, { groupe: g, manuel: false }) },
        el("span", { classe: "ligne-nom" },
          el("span", { classe: "nom", texte: g.nom }),
          badge ? el("span", { classe: "badge-relu", texte: badge.lien.textContent }) : null),
        desc,
        el("span", { classe: "meta" },
          el("span", { texte: choisi.dossier || t("liste.racine") }),
          g.exemplaires.length > 1 ? el("span", { classe: "versions", texte: insecables(t("liste.nVariantes", g.exemplaires.length, resumeOutils(g.exemplaires))) }) : null))));
  }
  montrer("etat-liste");
  // Descriptions : lues dans les SKILL.md (fichiers bruts, hors quota de l'API).
  const file = aLire.slice(0, 40);
  let i = 0;
  const lecteur = async () => {
    while (i < file.length) {
      const s = file[i++];
      try {
        const octets = await session.github.fichier(session.adresse.owner, session.adresse.repo, session.resolution.sha, s.skillMd);
        descriptions.get(s).textContent = lireFrontmatter(new TextDecoder().decode(octets)).data.description || "";
      } catch { /* description facultative */ }
    }
  };
  await Promise.all([lecteur(), lecteur(), lecteur(), lecteur()]);
}

// --- Analyse d'un Skill -----------------------------------------------------

async function analyser(skill, { groupe, manuel }) {
  const { github, adresse, resolution } = session;
  session.skill = skill;
  session.groupe = groupe;
  session.versionManuelle = manuel;
  const avecRetour = session.nbSkills > 1;
  const enCache = session.cache.get(skill.skillMd);
  if (enCache) {
    session.resultat = enCache;
    afficherRapport(skill, enCache, avecRetour);
    return;
  }
  $("texte-chargement").textContent = t("analyse.titre", skill.nom);
  const barre = $("barre");
  barre.hidden = false;
  barre.value = 0;
  montrer("etat-chargement");
  try {
    const r = await preparer({
      github, adresse, sha: resolution.sha, skill,
      progression: (fait, total) => { barre.max = total; barre.value = fait; $("texte-chargement").textContent = insecables(t("analyse.fichiers", fait, total)); },
    });
    if (session.skill !== skill) return;
    if (r.ok === false && r.raison) { erreur(r.raison); return; }
    session.cache.set(skill.skillMd, r);
    session.resultat = r;
    afficherRapport(skill, r, avecRetour);
  } catch (e) {
    erreur(e.message || t("erreur.inattendue"));
  }
}

const CLASSES_VERDICT = { "rien à signaler": "rien", "à lire": "lire", "à éviter": "eviter" };

function afficherRapport(skill, r, avecRetour) {
  const { adresse, resolution } = session;
  $("retour").hidden = !avecRetour;
  $("nom-skill").textContent = r.nom || skill.nom;
  $("description-skill").textContent = r.description;
  $("description-skill").title = r.description;

  const classe = CLASSES_VERDICT[r.verdict];
  const v = $("verdict");
  v.className = `verdict ${classe}`;
  v.textContent = t(`verdict.${classe}`);
  v.title = insecables(t(`verdict.${classe}.aide`));

  // Relu par Join Médicis
  const badge = badgeRelu(skill);
  $("ligne-relu").hidden = !badge;
  if (badge) {
    $("badge-relu").replaceWith(Object.assign(badge.lien, { id: "badge-relu" }));
    const { relu } = badge;
    $("relu-version").textContent = relu.memeVersion ? ""
      : insecables(t("relu.version", relu.commit.slice(0, 7), relu.verifieLe ? dateCourte(relu.verifieLe) : ""));
  }

  // Pastilles
  const licence = r.licence || resolution.licence;
  $("licence").textContent = licence ? t("pastille.licence", licence) : t("pastille.sansLicence");
  $("licence").title = insecables(licence ? t("pastille.licenceTitre", licence) : t("pastille.sansLicenceTitre"));
  $("licence").classList.toggle("alerte", !licence);
  const inv = r.scan.inventaire;
  $("contenu").textContent = t("pastille.contenu", inv.fichiers, inv.scripts);
  $("contenu").title = r.ecartes ? t("pastille.ecartes", r.ecartes) : "";
  $("etoiles").hidden = !resolution.etoiles; // ni inconnu ni zéro
  $("etoiles").textContent = resolution.etoiles == null ? "" : `★ ${compact(resolution.etoiles)}`;
  $("etoiles").title = resolution.etoiles == null ? "" : t("pastille.etoiles", resolution.etoiles);
  $("maj").hidden = !resolution.dateCommit;
  $("maj").textContent = resolution.dateCommit ? t("pastille.maj", dateCourte(resolution.dateCommit)) : "";
  afficherExemplaires(skill);

  // Contrôles de forme, et version allégée d'un gros dossier
  const constatsForme = [...r.controle.constats];
  if (r.allegement) {
    const a = r.allegement;
    const detail = a.parDossier.slice(0, 4).map((d) => `${d.dossier} (${d.fichiers})`).join(", ");
    constatsForme.unshift({
      niveau: "attention",
      message: t("allegement", a.avant, a.apres, `${detail}${a.parDossier.length > 4 ? "…" : ""}`),
    });
  }
  $("controles").replaceChildren(...constatsForme.map((c) => el("p", { classe: `constat ${c.niveau}`, texte: insecables(c.message) })));

  // Sécurité (repliée, ouverte d'office si « à éviter »)
  const details = $("details-scan");
  details.replaceChildren();
  const resume = [];
  let relus = 0;
  for (const [famille, francais] of Object.entries(FAMILLES)) {
    const liste = r.scan.constats[famille];
    // Les sept contrôles toujours affichés : ✓ rien trouvé, ! à lire, ✕ à éviter.
    const titre = titreFamille(famille, francais);
    const ouverts = liste.filter((x) => !x.relu);
    const etat = ouverts.some((x) => x.niveau === "eviter") ? "bloque" : ouverts.length ? "attention" : "ok";
    const icone = el("span", { classe: `compat ${etat}`, role: "img", "aria-label": t(`scan.etat.${etat}`), title: t(`scan.etat.${etat}`), texte: { ok: "✓", attention: "!", bloque: "✕" }[etat] });
    relus += liste.length - ouverts.length;
    if (ouverts.length) resume.push(`${titre} (${ouverts.length})`);
    if (!liste.length) {
      details.append(el("p", { classe: "famille vide" }, icone, el("span", { texte: titre })));
      continue;
    }
    details.append(el("details", { classe: "famille" },
      el("summary", {}, icone, el("span", { texte: t("scan.famille", titre, liste.length, liste.length - ouverts.length) })),
      el("ul", {}, ...liste.slice(0, 30).map((x) => el("li", { classe: x.relu ? "relu" : x.niveau === "eviter" ? "grave" : "" },
        el("span", { texte: `${x.ou} · ${libelleRegle(x)}` }),
        x.relu ? el("span", { classe: "raison", texte: insecables(t("scan.raison", x.relu)) }) : null)),
        liste.length > 30 ? el("li", { texte: t("scan.autres", liste.length - 30) }) : null)));
  }
  if (r.scan.domaines.length) {
    details.append(el("details", { classe: "famille" },
      el("summary", { texte: t("scan.adresses", r.scan.domaines.length) }),
      el("ul", {}, ...r.scan.domaines.slice(0, 40).map((d) => el("li", { texte: d })))));
  }
  // Paquets que le Skill installe : à vérifier sur leur page (aucun appel ici).
  if (r.paquets?.length) {
    details.append(el("details", { classe: "famille" },
      el("summary", { texte: t("scan.paquets", r.paquets.length) }),
      el("p", { classe: "petit aide-paquets", texte: insecables(t("scan.paquetsAide")) }),
      el("ul", {}, ...r.paquets.slice(0, 40).map((p) => el("li", {},
        el("a", { href: p.lien, target: "_blank", rel: "noopener", texte: p.nom }),
        el("span", { texte: ` · ${p.registre}` }))))));
  }
  $("resume-scan").textContent = (resume.length ? `· ${resume.join(", ")}` : t("scan.rien"))
    + (relus ? t("scan.relus", relus) : "");
  $("relire-ok").textContent = "";
  $("repli-scan").open = r.verdict === "à éviter";

  // Aperçu du SKILL.md (texte brut, jamais interprété)
  const texte = r.texteSkill || "";
  $("apercu").textContent = texte.length > 20000 ? `${texte.slice(0, 20000)}\n…` : texte;
  $("repli-apercu").open = false;

  // Source et version
  const lienSource = `https://github.com/${adresse.owner}/${adresse.repo}/tree/${resolution.sha}/${skill.dossier}`;
  $("source").replaceChildren(el("a", { href: lienSource, target: "_blank", rel: "noopener", texte: `${adresse.owner}/${adresse.repo}${skill.dossier ? `/${skill.dossier}` : ""}` }));
  $("version").textContent = t("fiche.versionTexte", resolution.ref, resolution.sha.slice(0, 7), resolution.dateCommit ? dateLongue(resolution.dateCommit) : "");
  $("titre-outils").hidden = $("outils").hidden = !r.outilsPreautorises;
  $("outils").textContent = r.outilsPreautorises || "";
  $("titre-empreinte").hidden = $("empreinte").hidden = true;
  $("empreinte").textContent = "";

  $("etapes").hidden = true;
  $("choix-ia").hidden = !r.ok;
  if (r.ok) construireChoixIA(r);
  montrer("etat-rapport");
}

// --- Choix de l'IA, téléchargement, étapes --------------------------------

/** Exemplaires d'un même Skill (un par outil) : liste de choix dans la carte. */
function afficherExemplaires(skill) {
  const exemplaires = session.groupe?.exemplaires || [skill];
  const plusieurs = exemplaires.length > 1;
  $("ligne-variante").hidden = !plusieurs;
  if (!plusieurs) { $("exemplaire").replaceChildren(); return; }
  const liste = el("select", {
    "aria-label": t("variante.aria"),
    title: insecables(t("variante.titre", exemplaires.length)),
  }, ...exemplaires.map((s) => {
    const libelle = libelleOutil(s.dossier);
    const option = el("option", { value: s.skillMd, texte: `${libelle || t("outil.dossierDuDepot")} · ${s.dossier}` });
    if (s === skill) option.selected = true;
    return option;
  }));
  liste.addEventListener("change", () => {
    const choisi = exemplaires.find((s) => s.skillMd === liste.value);
    if (choisi) analyser(choisi, { groupe: session.groupe, manuel: true });
  });
  $("exemplaire").replaceChildren(liste);
}

/** Pastille de compatibilité d'une IA : ✓, !, ✕ ou ?. */
function compatibilite(r, ia) {
  const constats = verifierPourIA(r.paquet, ia);
  const pire = ["bloquant", "attention", "info"].find((n) => constats.some((c) => c.niveau === n));
  const [classe, signe, defaut] = {
    bloquant: ["bloque", "✕", ""], attention: ["attention", "!", ""], info: ["inconnu", "?", ""],
  }[pire] || ["ok", "✓", t("ia.compatible")];
  const titre = insecables(constats.map((c) => c.message).join(" ") || defaut);
  return el("span", { classe: `compat ${classe}`, texte: signe, title: titre, "aria-label": titre });
}

function construireChoixIA(r) {
  const groupe = document.querySelector(".boutons-ia");
  groupe.replaceChildren(...IA.map((ia) => el("button", {
    type: "button", role: "radio", "aria-checked": "false", "data-ia": ia.id,
    onclick: () => choisirIA(ia.id),
  }, logoIA(ia), el("span", { classe: "nom-ia", texte: ia.nom }), compatibilite(r, ia))));
  const avertir = r.verdict === "à éviter";
  $("confiance").hidden = !avertir;
  $("case-confiance").checked = false;
  choisirIA(iaId);
}

function choisirIA(id) {
  const ia = IA.find((x) => x.id === id);
  const r = session.resultat;
  if (!ia || !r) return;
  iaId = id;
  ecrireStockage("derniereIA", id);
  // Un exemplaire plus adapté à cette IA existe : on le prend (sauf si
  // l'utilisateur a choisi sa version), ou on le signale.
  const exemplaires = session.groupe?.exemplaires || [];
  const mieux = exemplaires.length > 1 ? meilleur(exemplaires, id) : session.skill;
  if (mieux !== session.skill && !session.versionManuelle) {
    analyser(mieux, { groupe: session.groupe, manuel: false });
    return;
  }
  session.ia = ia;
  for (const b of document.querySelectorAll(".boutons-ia button")) b.setAttribute("aria-checked", String(b.dataset.ia === id));
  const constats = verifierPourIA(r.paquet, ia);
  if (mieux !== session.skill) {
    constats.push({ niveau: "info", message: t("ia.mieux", libelleOutil(mieux.dossier) || t("ia.dossierPrincipal"), mieux.dossier) });
  }
  $("controles-ia").replaceChildren(...constats.map((c) => el("p", { classe: `constat ${c.niveau}`, texte: insecables(c.message) })));
  session.bloqueIA = constats.some((c) => c.niveau === "bloquant");
  $("telecharger").textContent = ia.importer ? t("ia.telecharger", ia.nom) : t("ia.telechargerSeul", ia.nom);
  majBouton();
  $("etapes").hidden = true;
}

function ouvrirIA(ia) {
  if (!ia.importer) return; // Claude Code : rien à ouvrir, le panneau donne la commande
  const url = ia.importer;
  try { chrome.tabs.create({ url, active: true }); } catch { window.open(url, "_blank", "noopener"); }
}

function majBouton() {
  const r = session.resultat;
  const confianceRequise = r?.verdict === "à éviter";
  const interdit = !r?.zip || session.bloqueIA || (confianceRequise && !$("case-confiance").checked);
  $("telecharger").disabled = interdit;
}

async function telecharger() {
  const r = session.resultat;
  const ia = session.ia;
  if (!r?.zip || !ia) return;
  // Gemini refuse certains types de fichiers, Claude plus de 200 fichiers :
  // ZIP filtré ou réduit pour eux.
  const { zip, empreinte } = await zipPourIA(r, ia);
  const url = URL.createObjectURL(new Blob([zip], { type: "application/zip" }));
  const fichier = ia.importer ? `${r.nom}.zip` : nomFichier(r.nom, session.resolution.sha);
  const a = el("a", { href: url, download: fichier });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  $("empreinte").textContent = t("zip.empreinte", r.nom, Math.max(1, Math.round(zip.length / 1024)), empreinte);
  $("titre-empreinte").hidden = $("empreinte").hidden = false;
  afficherEtapes(ia);
  // Le ZIP est parti : on ouvre la page où le déposer.
  ouvrirIA(ia);
}

function afficherEtapes(ia) {
  $("titre-etapes").textContent = t(ia.importer ? "etapes.titre" : "etapes.titreInstaller", ia.nom);
  $("logo-etapes").src = `logos/${ia.id}.svg`;
  $("logo-etapes").className = `logo-${ia.id}`;
  $("liste-etapes").replaceChildren(...choisir(ia.etapes).map((e) => el("li", { texte: insecables(e) })));
  $("notes-ia").replaceChildren(...choisir(ia.notes).map((n) => el("li", { texte: insecables(n) })));
  $("ouvrir-ia").textContent = t("etapes.rouvrir", ia.nom);
  $("ouvrir-ia").hidden = !ia.importer;
  $("copier-skill").hidden = ia.id !== "mistral";
  $("copier-skill").textContent = t("etapes.copierSkill");
  // Claude Code : commande à coller dans le terminal, ou demande pour Claude Code.
  const parDossier = !ia.importer;
  $("commande").hidden = $("copier-commande").hidden = $("copier-demande").hidden = !parDossier;
  if (parDossier) {
    const os = systeme();
    $("commande").textContent = commande({ nom: session.resultat.nom, sha: session.resolution.sha, systeme: os });
    $("copier-commande").textContent = t("cc.commande", os === "windows" ? "PowerShell" : "Terminal");
    $("copier-demande").textContent = t("cc.demande.bouton");
  }
  $("date-verif").textContent = dateLongue(VERIFIE_LE);
  $("guide-ia").href = choisir(ia.guide);
  $("sources-ia").replaceChildren(...ia.sources.map((s) => el("li", {}, el("a", { href: choisir(s.url), target: "_blank", rel: "noopener", texte: choisir(s.libelle) }))));
  $("etapes").hidden = false;
}

// --- Relecture par une IA -----------------------------------------------------

function promptDuSkill() {
  const r = session.resultat;
  const { adresse, resolution, skill } = session;
  const lecteur = new TextDecoder();
  const textes = r.entrees.filter((e) => estTexte(e.octets)).map((e) => ({ chemin: e.chemin, texte: lecteur.decode(e.octets) }));
  const constats = Object.values(r.scan.constats).flat().filter((c) => !c.relu).slice(0, 20).map((c) => `${c.ou}${langue() === "fr" ? " : " : ": "}${libelleRegle(c)}`);
  return promptRelecture({
    nom: r.nom, description: r.description, commit: resolution.sha, textes, total: r.entrees.length, constats,
    source: `github.com/${adresse.owner}/${adresse.repo}${skill.dossier ? `/${skill.dossier}` : ""}`,
  });
}

async function faireRelire(ia) {
  if (!session.resultat) return;
  const texte = promptDuSkill();
  let copie = true;
  try { await navigator.clipboard.writeText(texte); } catch { copie = false; }
  const { url, prerempli } = adresseRelecture(ia.relecture, texte);
  try { chrome.tabs.create({ url, active: true }); } catch { window.open(url, "_blank", "noopener"); }
  const nom = ia.nom.replace(/\s*\(.*\)$/, "");
  $("relire-ok").textContent = insecables(prerempli ? t("relire.prerempli", nom) : copie ? t("relire.coller", nom) : t("relire.impossible"));
}

// --- Événements -------------------------------------------------------------

function brancher() {
  $("lien-bibliotheque").href = BIBLIOTHEQUE;
  $("logos-accueil").replaceChildren(...IA.map((ia) => el("span", {}, logoIA(ia), ia.nom)));
  $("lien-guide").href = GUIDE;
  $("lien-retours").href = RETOURS;
  $("lien-contact").href = `mailto:${CONTACT}`;
  // Langue : « » (automatique), « fr » ou « en ». Le panneau se recharge.
  $("langue").addEventListener("change", async () => {
    await ecrireStockage("langue", $("langue").value);
    location.reload();
  });
  $("reessayer").addEventListener("click", () => charger(true));
  $("retour").addEventListener("click", () => afficherListe(session.affiches.length ? session.affiches : session.skills, session.horsDossier));
  $("case-confiance").addEventListener("change", majBouton);
  $("telecharger").addEventListener("click", telecharger);
  // Le libellé redevient lisible après deux secondes : les deux boutons
  // restent reconnaissables.
  const copier = async (bouton, texte) => {
    const libelle = bouton.textContent;
    try {
      await navigator.clipboard.writeText(texte);
      bouton.textContent = t("cc.copie");
    } catch {
      bouton.textContent = t("copie.impossible");
    }
    setTimeout(() => { bouton.textContent = libelle; }, 2000);
  };
  $("copier-commande").addEventListener("click", () => copier($("copier-commande"), $("commande").textContent));
  $("copier-demande").addEventListener("click", () => {
    const { adresse, skill, resolution, resultat } = session;
    if (!resultat) return;
    copier($("copier-demande"), demande({
      nom: resultat.nom, sha: resolution.sha,
      source: `github.com/${adresse.owner}/${adresse.repo}${skill.dossier ? `/${skill.dossier}` : ""}`,
    }));
  });
  $("ouvrir-ia").addEventListener("click", () => { if (session.ia) ouvrirIA(session.ia); });
  // Relecture : un bouton par IA. Le prompt est copié, puis la nouvelle
  // conversation s'ouvre, pré-remplie quand il est assez court.
  $("boutons-relire").replaceChildren(...IA.filter((ia) => ia.relecture).map((ia) => el("button", {
    type: "button", "data-ia": ia.id, onclick: () => faireRelire(ia),
  }, logoIA(ia), el("span", { texte: ia.nom.replace(/\s*\(.*\)$/, "") }))));
  $("copier-skill").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(session.resultat?.texteSkill || "");
      $("copier-skill").textContent = t("copie.skill");
    } catch {
      $("copier-skill").textContent = t("copie.impossible");
    }
  });
  $("enregistrer-jeton").addEventListener("click", async () => {
    await ecrireStockage("jeton", $("jeton").value.trim());
    $("jeton-ok").textContent = t("reglages.enregistre");
    charger(true);
  });
  lireStockage("jeton").then((j) => { if (j) $("jeton").value = j; });
  // Réglages derrière le rouage ; thème clair ou sombre.
  $("ouvrir-reglages").addEventListener("click", () => {
    const ouvert = $("reglages").hidden;
    $("reglages").hidden = !ouvert;
    $("ouvrir-reglages").setAttribute("aria-expanded", String(ouvert));
    if (ouvert) $("reglages").scrollIntoView({ block: "nearest" });
  });
  for (const b of document.querySelectorAll(".interrupteur button")) {
    b.addEventListener("click", () => { appliquerTheme(b.dataset.choix); ecrireStockage("theme", b.dataset.choix); });
  }

  // Suivre l'onglet actif (changement d'onglet, navigation dans GitHub).
  try {
    chrome.tabs.onActivated.addListener(() => relancer());
    chrome.tabs.onUpdated.addListener((_id, changement, onglet) => {
      if (onglet.active && (changement.url || changement.status === "complete")) relancer();
    });
  } catch { /* hors extension (tests) */ }
}

function relancer() {
  clearTimeout(chargementEnCours);
  chargementEnCours = setTimeout(() => charger(false), 250);
}

/** Langue de l'interface : choix enregistré, sinon celle du navigateur. */
async function choisirLangueInterface() {
  appliquerTheme(await lireStockage("theme"));
  const choix = (await lireStockage("langue")) || "";
  let navigateur = navigator.language;
  try { navigateur = chrome.i18n.getUILanguage() || navigateur; } catch { /* hors extension */ }
  choisirLangue(choix || detecter(navigateur));
  $("langue").value = choix;
  traduirePage();
}

async function demarrer() {
  await choisirLangueInterface();
  const id = await lireStockage("derniereIA");
  if (IA.some((x) => x.id === id)) iaId = id;
  brancher();
  await charger(true);
}

demarrer();

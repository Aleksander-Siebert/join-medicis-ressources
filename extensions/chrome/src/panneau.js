// Panneau latéral : lit l'onglet GitHub actif, trouve les Skills, scanne,
// construit le ZIP et guide l'import. Tout se passe dans le navigateur :
// seuls GitHub (API et fichiers bruts) sont contactés.
// Aucun contenu venu d'un dépôt n'est inséré en HTML : textContent partout.

import { lireAdresse, creerGitHub } from "./lib/github.js";
import { decouvrir, selectionner } from "./lib/decouvrir.js";
import { lireFrontmatter } from "./lib/frontmatter.js";
import { preparer, zipPourIA, fichiersPourIA } from "./lib/paquet.js";
import { promptRelecture } from "./lib/relecture.js";
import { estTexte } from "./lib/formats.js";
import { verifierPourIA } from "./lib/valider.js";
import { grouper, meilleur, libelleOutil } from "./lib/versions.js";
import { FAMILLES } from "./lib/scanner.js";
import { IA, VERIFIE_LE, GUIDE, BIBLIOTHEQUE } from "./donnees/ia.js";
import { nombre } from "./lib/texte.js";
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
function insecables(t) {
  return t.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»").replace(/ ([:;!?])/g, "\u00a0$1");
}

function dateFr(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

function dateCourte(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

const COMPACT = new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 });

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
      texte: relu.joinMedicis ? "Skill Join Médicis" : "Relu par Join Médicis",
      title: relu.fiche ? "Voir sa fiche sur joinmedicis.com" : "Voir la bibliothèque Join Médicis",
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
  $("texte-chargement").textContent = `Lecture de ${adresse.owner}/${adresse.repo}…`;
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
      erreur(tronque
        ? "Ce dépôt est trop gros pour être lu en une fois. Ouvre directement le dossier du Skill."
        : "Aucun fichier SKILL.md dans ce dépôt : ce n'est pas un Skill.");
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
    if (session.cle === cle) erreur(e.message || "Erreur inattendue.");
  }
}

// --- Liste des Skills d'un dépôt ------------------------------------------

/** Groupe (exemplaires du même Skill) qui contient ce Skill. */
function groupeDe(skill) {
  const { groupes } = grouper(session.skills);
  return groupes.find((g) => g.exemplaires.includes(skill)) || { cle: skill.dossier, nom: skill.nom, exemplaires: [skill] };
}

function resumeOutils(exemplaires) {
  const libelles = [...new Set(exemplaires.map((s) => libelleOutil(s.dossier) || "dossier du dépôt"))];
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
  $("etoiles-depot").textContent = etoiles == null ? "" : `★ ${COMPACT.format(etoiles)}`;
  $("resume-liste").textContent = (horsDossier
    ? `Aucun Skill dans ce dossier. ${nombre(groupes.length, "Skill")} ailleurs dans le dépôt.`
    : `${nombre(groupes.length, "Skill")} dans ce dépôt.`)
    + (session.tronque ? " Liste partielle : le dépôt est trop gros pour être lu en une fois ; ouvre le dossier du Skill s'il manque." : "")
    + " Choisis celui à installer :";
  $("details-liste").textContent = [
    exemplaires > groupes.length ? "Ce dépôt publie ses Skills en plusieurs variantes, une par outil : la plus adaptée à ton IA est prise d'office." : "",
    tests ? `${nombre(tests, "copie de test ignorée", "copies de test ignorées")}.` : "",
  ].filter(Boolean).join(" ");
  const ul = $("liste-skills");
  ul.replaceChildren();
  const descriptions = new Map();
  const aLire = [];
  for (const g of groupes) {
    const choisi = meilleur(g.exemplaires, iaId);
    const routeur = choisi.routeur;
    const desc = el("span", { classe: "desc", texte: routeur ? "Sommaire d'un pack : à télécharger depuis la page du pack." : "" });
    if (!routeur) { descriptions.set(choisi, desc); aLire.push(choisi); }
    const badge = badgeRelu(choisi);
    ul.append(el("li", {},
      el("button", { type: "button", onclick: () => analyser(choisi, { groupe: g, manuel: false }) },
        el("span", { classe: "ligne-nom" },
          el("span", { classe: "nom", texte: g.nom }),
          badge ? el("span", { classe: "badge-relu", texte: badge.lien.textContent }) : null),
        desc,
        el("span", { classe: "meta" },
          el("span", { texte: choisi.dossier || "racine du dépôt" }),
          g.exemplaires.length > 1 ? el("span", { classe: "versions", texte: ` · ${g.exemplaires.length} variantes : ${resumeOutils(g.exemplaires)}` }) : null))));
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
  $("texte-chargement").textContent = `Analyse de ${skill.nom}…`;
  const barre = $("barre");
  barre.hidden = false;
  barre.value = 0;
  montrer("etat-chargement");
  try {
    const r = await preparer({
      github, adresse, sha: resolution.sha, skill,
      progression: (fait, total) => { barre.max = total; barre.value = fait; $("texte-chargement").textContent = `Téléchargement des fichiers : ${fait} sur ${total}`; },
    });
    if (session.skill !== skill) return;
    if (r.ok === false && r.raison) { erreur(r.raison); return; }
    session.cache.set(skill.skillMd, r);
    session.resultat = r;
    afficherRapport(skill, r, avecRetour);
  } catch (e) {
    erreur(e.message || "Erreur inattendue.");
  }
}

const LIBELLES_VERDICT = {
  "rien à signaler": ["rien", "Rien à signaler", "Le scan n'a trouvé aucun signe connu de risque."],
  "à lire": ["lire", "À lire", "Le scan a relevé des points à lire avant d'installer : voir « Sécurité »."],
  "à éviter": ["eviter", "À éviter", "Le scan a relevé des signes de risque : à éviter, sauf si tu sais pourquoi."],
};

function afficherRapport(skill, r, avecRetour) {
  const { adresse, resolution } = session;
  $("retour").hidden = !avecRetour;
  $("nom-skill").textContent = r.nom || skill.nom;
  $("description-skill").textContent = r.description;
  $("description-skill").title = r.description;

  const [classe, libelle, explication] = LIBELLES_VERDICT[r.verdict];
  const v = $("verdict");
  v.className = `verdict ${classe}`;
  v.textContent = libelle;
  v.title = explication;

  // Relu par Join Médicis
  const badge = badgeRelu(skill);
  $("ligne-relu").hidden = !badge;
  if (badge) {
    $("badge-relu").replaceWith(Object.assign(badge.lien, { id: "badge-relu" }));
    const { relu } = badge;
    $("relu-version").textContent = relu.memeVersion ? ""
      : `relu au commit ${relu.commit.slice(0, 7)}${relu.verifieLe ? ` (${dateCourte(relu.verifieLe)})` : ""} : cette version a changé depuis`;
  }

  // Pastilles
  const licence = r.licence || resolution.licence;
  $("licence").textContent = licence ? `Licence ${licence}` : "Licence non indiquée";
  $("licence").title = licence ? `Licence : ${licence}` : "Aucune licence indiquée : vérifie les droits avant de partager ce Skill.";
  $("licence").classList.toggle("alerte", !licence);
  const inv = r.scan.inventaire;
  $("contenu").textContent = `${nombre(inv.fichiers, "fichier")} · ${inv.scripts ? nombre(inv.scripts, "script") : "sans script"}`;
  $("contenu").title = r.ecartes ? `${nombre(r.ecartes, "fichier de dépôt écarté", "fichiers de dépôt écartés")} (.git, .github…)` : "";
  $("etoiles").hidden = !resolution.etoiles; // ni inconnu ni zéro
  $("etoiles").textContent = resolution.etoiles == null ? "" : `★ ${COMPACT.format(resolution.etoiles)}`;
  $("etoiles").title = resolution.etoiles == null ? "" : `${resolution.etoiles} étoiles sur GitHub`;
  $("maj").hidden = !resolution.dateCommit;
  $("maj").textContent = resolution.dateCommit ? `Mis à jour le ${dateCourte(resolution.dateCommit)}` : "";
  afficherExemplaires(skill);

  // Contrôles de forme, et version allégée d'un gros dossier
  const constatsForme = [...r.controle.constats];
  if (r.allegement) {
    const a = r.allegement;
    const detail = a.parDossier.slice(0, 4).map((d) => `${d.dossier} (${d.fichiers})`).join(", ");
    constatsForme.unshift({
      niveau: "attention",
      message: `Version allégée : ce dossier compte ${a.avant} fichiers. Seuls le SKILL.md, ses dossiers (scripts, references, assets…), la licence et les fichiers qu'il cite sont pris : ${nombre(a.apres, "fichier")}. Écartés : ${detail}${a.parDossier.length > 4 ? "…" : ""}.`,
    });
  }
  $("controles").replaceChildren(...constatsForme.map((c) => el("p", { classe: `constat ${c.niveau}`, texte: insecables(c.message) })));

  // Sécurité (repliée, ouverte d'office si « à éviter »)
  const details = $("details-scan");
  details.replaceChildren();
  const resume = [];
  let relus = 0;
  for (const [famille, titre] of Object.entries(FAMILLES)) {
    const liste = r.scan.constats[famille];
    if (!liste.length) continue;
    const ouverts = liste.filter((x) => !x.relu).length;
    relus += liste.length - ouverts;
    if (ouverts) resume.push(`${titre} (${ouverts})`);
    details.append(el("details", { classe: "famille" },
      el("summary", { texte: `${titre} (${liste.length}${ouverts < liste.length ? `, dont ${liste.length - ouverts} relu${liste.length - ouverts > 1 ? "s" : ""}` : ""})` }),
      el("ul", {}, ...liste.slice(0, 30).map((x) => el("li", { classe: x.relu ? "relu" : x.niveau === "eviter" ? "grave" : "" },
        el("span", { texte: `${x.ou} · ${x.regle}` }),
        x.relu ? el("span", { classe: "raison", texte: ` · relu par Join Médicis : ${x.relu}` }) : null)),
        liste.length > 30 ? el("li", { texte: `… et ${nombre(liste.length - 30, "autre")}` }) : null)));
  }
  if (r.scan.domaines.length) {
    details.append(el("details", { classe: "famille" },
      el("summary", { texte: `Adresses web citées (${r.scan.domaines.length})` }),
      el("ul", {}, ...r.scan.domaines.slice(0, 40).map((d) => el("li", { texte: d })))));
  }
  $("resume-scan").textContent = (resume.length ? `· ${resume.join(", ")}` : "· rien à signaler")
    + (relus ? ` · ${nombre(relus, "passage relu", "passages relus")} par Join Médicis` : "");
  $("relire-ok").textContent = "";
  $("repli-scan").open = r.verdict === "à éviter";

  // Aperçu du SKILL.md (texte brut, jamais interprété)
  const texte = r.texteSkill || "";
  $("apercu").textContent = texte.length > 20000 ? `${texte.slice(0, 20000)}\n…` : texte;
  $("repli-apercu").open = false;

  // Source et version
  const lienSource = `https://github.com/${adresse.owner}/${adresse.repo}/tree/${resolution.sha}/${skill.dossier}`;
  $("source").replaceChildren(el("a", { href: lienSource, target: "_blank", rel: "noopener", texte: `${adresse.owner}/${adresse.repo}${skill.dossier ? `/${skill.dossier}` : ""}` }));
  $("version").textContent = `${resolution.ref} · commit ${resolution.sha.slice(0, 7)}${resolution.dateCommit ? ` du ${dateFr(resolution.dateCommit)}` : ""}`;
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
    "aria-label": "Variante du Skill",
    title: `${exemplaires.length} variantes, une par outil : celle de l'outil le plus proche de ton IA est prise d'office.`,
  }, ...exemplaires.map((s) => {
    const libelle = libelleOutil(s.dossier);
    const option = el("option", { value: s.skillMd, texte: `${libelle || "dossier du dépôt"} · ${s.dossier}` });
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
  }[pire] || ["ok", "✓", "Compatible : rien à signaler pour cette IA."];
  const titre = constats.map((c) => c.message).join(" ") || defaut;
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
    constats.push({ niveau: "info", message: `Une variante prévue pour ${libelleOutil(mieux.dossier) || "le dossier principal du dépôt"} existe (${mieux.dossier}) : choisis-la dans « Variante » si tu préfères.` });
  }
  $("controles-ia").replaceChildren(...constats.map((c) => el("p", { classe: `constat ${c.niveau}`, texte: insecables(c.message) })));
  session.bloqueIA = constats.some((c) => c.niveau === "bloquant");
  $("telecharger").textContent = `Télécharger et ouvrir ${ia.nom}`;
  afficherSecours(r, ia, constats);
  majBouton();
  $("etapes").hidden = true;
}

/** Version réduite, proposée quand le Skill dépasse le seuil constaté d'une IA. */
function afficherSecours(r, ia, constats) {
  const { garde, reduction } = constats.some((c) => c.code === "fichiers-nombreux")
    ? fichiersPourIA(r, ia, { reduit: true }) : { garde: [], reduction: null };
  const utile = Boolean(reduction?.suffit && reduction.parDossier.length);
  $("secours").hidden = !utile;
  if (!utile) return;
  const detail = reduction.parDossier.slice(0, 3).map((d) => `${d.dossier} (${d.fichiers})`).join(", ");
  $("texte-secours").textContent = insecables(`Si ${ia.nom} refuse le ZIP complet : version réduite à ${garde.length} fichiers, sans ${detail}${reduction.parDossier.length > 3 ? "…" : ""}. Les textes et scripts restent ; la partie du Skill qui se sert de ces fichiers ne marchera pas.`);
  $("telecharger-reduit").textContent = `Télécharger la version réduite (${garde.length} fichiers)`;
}

function ouvrirIA(ia) {
  const url = ia.importer || ia.page;
  try { chrome.tabs.create({ url, active: true }); } catch { window.open(url, "_blank", "noopener"); }
}

function majBouton() {
  const r = session.resultat;
  const confianceRequise = r?.verdict === "à éviter";
  const interdit = !r?.zip || session.bloqueIA || (confianceRequise && !$("case-confiance").checked);
  $("telecharger").disabled = interdit;
  $("telecharger-reduit").disabled = interdit;
}

async function telecharger(reduit = false) {
  const r = session.resultat;
  const ia = session.ia;
  if (!r?.zip || !ia) return;
  // Gemini refuse certains types de fichiers : ZIP filtré pour lui ;
  // version réduite à la demande, sous le seuil constaté de l'IA.
  const { zip, empreinte } = await zipPourIA(r, ia, { reduit });
  const url = URL.createObjectURL(new Blob([zip], { type: "application/zip" }));
  const a = el("a", { href: url, download: `${r.nom}.zip` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  $("empreinte").textContent = `${r.nom}.zip · ${Math.max(1, Math.round(zip.length / 1024))} Ko · SHA-256 ${empreinte}`;
  $("titre-empreinte").hidden = $("empreinte").hidden = false;
  afficherEtapes(ia);
  // Le ZIP est parti : on ouvre la page où le déposer.
  ouvrirIA(ia);
}

function afficherEtapes(ia) {
  $("titre-etapes").textContent = `Importer dans ${ia.nom}`;
  $("logo-etapes").src = `logos/${ia.id}.svg`;
  $("logo-etapes").className = `logo-${ia.id}`;
  $("liste-etapes").replaceChildren(...ia.etapes.map((e) => el("li", { texte: insecables(e) })));
  $("notes-ia").replaceChildren(...ia.notes.map((n) => el("li", { texte: insecables(n) })));
  $("ouvrir-ia").textContent = `Rouvrir la page d'import de ${ia.nom}`;
  $("copier-skill").hidden = ia.id !== "mistral";
  $("date-verif").textContent = dateFr(VERIFIE_LE);
  $("guide-ia").href = ia.guide;
  $("sources-ia").replaceChildren(...ia.sources.map((s) => el("li", {}, el("a", { href: s.url, target: "_blank", rel: "noopener", texte: s.libelle }))));
  $("etapes").hidden = false;
}

// --- Événements -------------------------------------------------------------

function brancher() {
  $("lien-bibliotheque").href = BIBLIOTHEQUE;
  $("logos-accueil").replaceChildren(...IA.map((ia) => el("span", {}, logoIA(ia), ia.nom)));
  $("lien-guide").href = GUIDE;
  $("reessayer").addEventListener("click", () => charger(true));
  $("retour").addEventListener("click", () => afficherListe(session.affiches.length ? session.affiches : session.skills, session.horsDossier));
  $("case-confiance").addEventListener("change", majBouton);
  $("telecharger").addEventListener("click", () => telecharger(false));
  $("telecharger-reduit").addEventListener("click", () => telecharger(true));
  $("ouvrir-ia").addEventListener("click", () => { if (session.ia) ouvrirIA(session.ia); });
  $("relire").addEventListener("click", async () => {
    const r = session.resultat;
    if (!r) return;
    const { adresse, resolution, skill } = session;
    const lecteur = new TextDecoder();
    const textes = r.entrees.filter((e) => estTexte(e.octets)).map((e) => ({ chemin: e.chemin, texte: lecteur.decode(e.octets) }));
    const constats = Object.values(r.scan.constats).flat().filter((c) => !c.relu).slice(0, 20).map((c) => `${c.ou} : ${c.regle}`);
    const texte = promptRelecture({
      nom: r.nom, description: r.description, commit: resolution.sha, textes, total: r.entrees.length, constats,
      source: `github.com/${adresse.owner}/${adresse.repo}${skill.dossier ? `/${skill.dossier}` : ""}`,
    });
    try {
      await navigator.clipboard.writeText(texte);
      $("relire-ok").textContent = "Copié. Colle-le dans une nouvelle conversation de ton IA : elle relit le Skill sans l'installer.";
    } catch {
      $("relire-ok").textContent = "Copie impossible : autorise le presse-papiers pour cette extension.";
    }
  });
  $("copier-skill").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(session.resultat?.texteSkill || "");
      $("copier-skill").textContent = "SKILL.md copié";
    } catch {
      $("copier-skill").textContent = "Copie impossible";
    }
  });
  $("enregistrer-jeton").addEventListener("click", async () => {
    await ecrireStockage("jeton", $("jeton").value.trim());
    $("jeton-ok").textContent = "Enregistré.";
    charger(true);
  });
  lireStockage("jeton").then((j) => { if (j) $("jeton").value = j; });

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

async function demarrer() {
  const id = await lireStockage("derniereIA");
  if (IA.some((x) => x.id === id)) iaId = id;
  brancher();
  await charger(true);
}

demarrer();

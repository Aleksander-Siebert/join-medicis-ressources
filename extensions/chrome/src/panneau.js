// Panneau latéral : lit l'onglet GitHub actif, trouve les Skills, scanne,
// construit le ZIP et guide l'import. Tout se passe dans le navigateur :
// seuls GitHub (API et fichiers bruts) sont contactés.
// Aucun contenu venu d'un dépôt n'est inséré en HTML : textContent partout.

import { lireAdresse, creerGitHub } from "./lib/github.js";
import { decouvrir, selectionner } from "./lib/decouvrir.js";
import { lireFrontmatter } from "./lib/frontmatter.js";
import { preparer } from "./lib/paquet.js";
import { verifierPourIA } from "./lib/valider.js";
import { grouper, meilleur, libelleOutil } from "./lib/versions.js";
import { FAMILLES } from "./lib/scanner.js";
import { IA, VERIFIE_LE, GUIDE, BIBLIOTHEQUE } from "./donnees/ia.js";
import { nombre } from "./lib/texte.js";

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
  $("resume-liste").textContent = (horsDossier
    ? `Aucun Skill dans ce dossier. ${nombre(groupes.length, "Skill")} ailleurs dans ${adresse.owner}/${adresse.repo}.`
    : `${nombre(groupes.length, "Skill")} dans ${adresse.owner}/${adresse.repo}.`)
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
    ul.append(el("li", {},
      el("button", { type: "button", onclick: () => analyser(choisi, { groupe: g, manuel: false }) },
        el("span", { classe: "nom", texte: g.nom }),
        el("span", { classe: "chemin", texte: choisi.dossier || "(racine du dépôt)" }),
        g.exemplaires.length > 1 ? el("span", { classe: "versions", texte: `${g.exemplaires.length} variantes : ${resumeOutils(g.exemplaires)}` }) : null,
        desc)));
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
  "rien à signaler": ["rien", "Rien à signaler"],
  "à lire": ["lire", "À lire avant d'installer"],
  "à éviter": ["eviter", "À éviter, sauf si tu sais pourquoi"],
};

function afficherRapport(skill, r, avecRetour) {
  const { adresse, resolution } = session;
  $("retour").hidden = !avecRetour;
  $("nom-skill").textContent = r.nom || skill.nom;
  $("description-skill").textContent = r.description;
  const lienSource = `https://github.com/${adresse.owner}/${adresse.repo}/tree/${resolution.sha}/${skill.dossier}`;
  $("source").replaceChildren(el("a", { href: lienSource, target: "_blank", rel: "noopener", texte: `${adresse.owner}/${adresse.repo}${skill.dossier ? `/${skill.dossier}` : ""}` }));
  $("version").textContent = `${resolution.ref} · commit ${resolution.sha.slice(0, 7)}${resolution.dateCommit ? ` du ${dateFr(resolution.dateCommit)}` : ""}`;
  afficherExemplaires(skill);
  $("licence").textContent = r.licence || resolution.licence || "non indiquée : vérifie les droits avant de partager ce Skill";
  const inv = r.scan.inventaire;
  $("contenu").textContent = `${nombre(inv.fichiers, "fichier")}, dont ${nombre(inv.scripts, "script")}${r.ecartes ? ` · ${nombre(r.ecartes, "fichier de dépôt écarté", "fichiers de dépôt écartés")}` : ""}`;
  $("titre-outils").hidden = $("outils").hidden = !r.outilsPreautorises;
  $("outils").textContent = r.outilsPreautorises || "";

  const [classe, libelle] = LIBELLES_VERDICT[r.verdict];
  const v = $("verdict");
  v.className = `verdict ${classe}`;
  v.replaceChildren(el("span", { texte: `Scan de sécurité : ${libelle}` }),
    el("p", { classe: "petit", texte: "Le scan cherche des signes connus (consignes cachées, texte invisible, secrets, code dangereux). Il ne garantit pas qu'un Skill est sûr : lis le SKILL.md." }));

  const details = $("details-scan");
  details.replaceChildren();
  for (const [famille, titre] of Object.entries(FAMILLES)) {
    const liste = r.scan.constats[famille];
    if (!liste.length) continue;
    details.append(el("details", { classe: "famille" },
      el("summary", { texte: `${titre} (${liste.length})` }),
      el("ul", {}, ...liste.slice(0, 30).map((x) => el("li", { texte: `${x.ou} · ${x.regle}` })),
        liste.length > 30 ? el("li", { texte: `… et ${nombre(liste.length - 30, "autre")}` }) : null)));
  }
  if (r.scan.domaines.length) {
    details.append(el("details", { classe: "famille" },
      el("summary", { texte: `Adresses web citées (${r.scan.domaines.length})` }),
      el("ul", {}, ...r.scan.domaines.slice(0, 40).map((d) => el("li", { texte: d })))));
  }

  const controles = $("controles");
  controles.replaceChildren(...r.controle.constats.map((c) => el("p", { classe: `constat ${c.niveau}`, texte: insecables(c.message) })));

  $("etapes").hidden = true;
  $("empreinte").textContent = "";
  $("choix-ia").hidden = !r.ok;
  if (r.ok) construireChoixIA(r);
  montrer("etat-rapport");
}

// --- Choix de l'IA, téléchargement, étapes --------------------------------

/** Exemplaires d'un même Skill (un par outil) : liste de choix dans la fiche. */
function afficherExemplaires(skill) {
  const exemplaires = session.groupe?.exemplaires || [skill];
  const plusieurs = exemplaires.length > 1;
  $("titre-exemplaire").hidden = $("exemplaire").hidden = !plusieurs;
  if (!plusieurs) return;
  const liste = el("select", { "aria-label": "Variante du Skill" },
    ...exemplaires.map((s) => {
      const libelle = libelleOutil(s.dossier);
      const option = el("option", { value: s.skillMd, texte: `${libelle || "dossier du dépôt"} · ${s.dossier}` });
      if (s === skill) option.selected = true;
      return option;
    }));
  liste.addEventListener("change", () => {
    const choisi = exemplaires.find((s) => s.skillMd === liste.value);
    if (choisi) analyser(choisi, { groupe: session.groupe, manuel: true });
  });
  $("exemplaire").replaceChildren(liste,
    el("p", { classe: "petit", texte: `${exemplaires.length} variantes, une par outil : celle de l'outil le plus proche de ton IA est prise d'office.` }));
}

function construireChoixIA(r) {
  const groupe = document.querySelector(".boutons-ia");
  groupe.replaceChildren(...IA.map((ia) => el("button", {
    type: "button", role: "radio", "aria-checked": "false", "data-ia": ia.id, texte: ia.nom,
    onclick: () => choisirIA(ia.id),
  })));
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
  majBouton();
  $("etapes").hidden = true;
}

function ouvrirIA(ia) {
  const url = ia.importer || ia.page;
  try { chrome.tabs.create({ url, active: true }); } catch { window.open(url, "_blank", "noopener"); }
}

function majBouton() {
  const r = session.resultat;
  const confianceRequise = r?.verdict === "à éviter";
  $("telecharger").disabled = !r?.zip || session.bloqueIA || (confianceRequise && !$("case-confiance").checked);
}

function telecharger() {
  const r = session.resultat;
  const ia = session.ia;
  if (!r?.zip || !ia) return;
  const url = URL.createObjectURL(new Blob([r.zip], { type: "application/zip" }));
  const a = el("a", { href: url, download: `${r.nom}.zip` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  $("empreinte").textContent = `${r.nom}.zip · ${Math.max(1, Math.round(r.zip.length / 1024))} Ko · SHA-256 ${r.empreinte}`;
  afficherEtapes(ia);
  // Le ZIP est parti : on ouvre la page où le déposer.
  ouvrirIA(ia);
}

function afficherEtapes(ia) {
  $("titre-etapes").textContent = `Importer dans ${ia.nom}`;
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
  $("lien-guide").href = GUIDE;
  $("reessayer").addEventListener("click", () => charger(true));
  $("retour").addEventListener("click", () => afficherListe(session.affiches.length ? session.affiches : session.skills, session.horsDossier));
  $("case-confiance").addEventListener("change", majBouton);
  $("telecharger").addEventListener("click", telecharger);
  $("ouvrir-ia").addEventListener("click", () => { if (session.ia) ouvrirIA(session.ia); });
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

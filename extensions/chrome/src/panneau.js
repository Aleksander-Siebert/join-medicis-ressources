// Panneau latéral : lit l'onglet GitHub actif, trouve les Skills, scanne,
// construit le ZIP et guide l'import. Tout se passe dans le navigateur :
// seuls GitHub (API et fichiers bruts) sont contactés.
// Aucun contenu venu d'un dépôt n'est inséré en HTML : textContent partout.

import { lireAdresse, creerGitHub } from "./lib/github.js";
import { decouvrir, selectionner } from "./lib/decouvrir.js";
import { lireFrontmatter } from "./lib/frontmatter.js";
import { preparer } from "./lib/paquet.js";
import { verifierPourIA } from "./lib/valider.js";
import { FAMILLES } from "./lib/scanner.js";
import { IA, VERIFIE_LE, GUIDE, BIBLIOTHEQUE } from "./donnees/ia.js";

const $ = (id) => document.getElementById(id);
const ETATS = ["etat-hors-github", "etat-chargement", "etat-erreur", "etat-liste", "etat-rapport"];

let session = { cle: null, adresse: null, resolution: null, github: null, skills: [], liste: [], resultat: null, skill: null, ia: null };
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
    session.cle = null;
    montrer("etat-hors-github");
    return;
  }
  const cle = `${adresse.owner}/${adresse.repo}/${adresse.type}/${adresse.reste.join("/")}`;
  if (!force && cle === session.cle) return;
  session = { ...session, cle, adresse, resultat: null, skill: null };
  $("texte-chargement").textContent = `Lecture de ${adresse.owner}/${adresse.repo}…`;
  $("barre").hidden = true;
  montrer("etat-chargement");
  try {
    const github = creerGitHub({ jeton: (await lireStockage("jeton")) || "" });
    const resolution = await github.resoudre(adresse);
    const { entrees, tronque } = await github.arbre(adresse.owner, adresse.repo, resolution.sha);
    if (session.cle !== cle) return; // l'utilisateur a changé de page entre-temps
    const skills = decouvrir(entrees, adresse.repo);
    session = { ...session, github, resolution, skills, tronque };
    if (!skills.length) {
      erreur(tronque
        ? "Ce dépôt est trop gros pour être lu en une fois. Ouvre directement le dossier du Skill."
        : "Aucun fichier SKILL.md dans ce dépôt : ce n'est pas un Skill.");
      return;
    }
    const choix = selectionner(skills, resolution.chemin);
    if (choix.mode === "un") {
      await analyser(choix.skills[0], false);
    } else {
      await afficherListe(choix.skills.length ? choix.skills : skills, !choix.skills.length);
    }
  } catch (e) {
    if (session.cle === cle) erreur(e.message || "Erreur inattendue.");
  }
}

// --- Liste des Skills d'un dépôt ------------------------------------------

async function afficherListe(skills, horsDossier) {
  session.liste = skills;
  const { adresse } = session;
  $("resume-liste").textContent = horsDossier
    ? `Aucun Skill dans ce dossier. ${skills.length} Skill(s) ailleurs dans ${adresse.owner}/${adresse.repo} :`
    : `${skills.length} Skill(s) dans ${adresse.owner}/${adresse.repo}. Choisis celui à installer :`;
  if (session.tronque) {
    $("resume-liste").textContent += " (liste partielle : le dépôt est trop gros pour être lu en une fois ; ouvre le dossier du Skill s'il manque)";
  }
  const ul = $("liste-skills");
  ul.replaceChildren();
  const descriptions = new Map();
  for (const s of skills) {
    const desc = el("span", { classe: "desc", texte: s.routeur ? "Sommaire d'un pack : à télécharger depuis la page du pack." : "" });
    descriptions.set(s, desc);
    ul.append(el("li", {},
      el("button", { type: "button", onclick: () => analyser(s, true) },
        el("span", { classe: "nom", texte: s.nom }),
        el("span", { classe: "chemin", texte: s.dossier || "(racine du dépôt)" }),
        desc)));
  }
  montrer("etat-liste");
  // Descriptions : lues dans les SKILL.md (fichiers bruts, hors quota de l'API).
  const aLire = skills.filter((s) => !s.routeur).slice(0, 40);
  let i = 0;
  const lecteur = async () => {
    while (i < aLire.length) {
      const s = aLire[i++];
      try {
        const octets = await session.github.fichier(session.adresse.owner, session.adresse.repo, session.resolution.sha, s.skillMd);
        const d = lireFrontmatter(new TextDecoder().decode(octets)).data.description || "";
        descriptions.get(s).textContent = d;
      } catch { /* description facultative */ }
    }
  };
  await Promise.all([lecteur(), lecteur(), lecteur(), lecteur()]);
}

// --- Analyse d'un Skill -----------------------------------------------------

async function analyser(skill, depuisListe) {
  const { github, adresse, resolution } = session;
  session.skill = skill;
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
    session.resultat = r;
    afficherRapport(skill, r, depuisListe || session.skills.length > 1);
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
  $("licence").textContent = r.licence || resolution.licence || "non indiquée : vérifie les droits avant de partager ce Skill";
  const inv = r.scan.inventaire;
  $("contenu").textContent = `${inv.fichiers} fichier(s), dont ${inv.scripts} script(s)${r.ecartes ? ` · ${r.ecartes} fichier(s) de dépôt écarté(s)` : ""}`;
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
        liste.length > 30 ? el("li", { texte: `… et ${liste.length - 30} autre(s)` }) : null)));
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

function construireChoixIA(r) {
  const groupe = document.querySelector(".boutons-ia");
  groupe.replaceChildren(...IA.map((ia) => el("button", {
    type: "button", role: "radio", "aria-checked": "false", "data-ia": ia.id, texte: ia.nom,
    onclick: () => choisirIA(ia.id),
  })));
  const avertir = r.verdict === "à éviter";
  $("confiance").hidden = !avertir;
  $("case-confiance").checked = false;
  lireStockage("derniereIA").then((id) => choisirIA(IA.some((x) => x.id === id) ? id : "claude"));
}

function choisirIA(id) {
  const ia = IA.find((x) => x.id === id);
  const r = session.resultat;
  if (!ia || !r) return;
  session.ia = ia;
  for (const b of document.querySelectorAll(".boutons-ia button")) b.setAttribute("aria-checked", String(b.dataset.ia === id));
  const constats = verifierPourIA(r.paquet, ia);
  $("controles-ia").replaceChildren(...constats.map((c) => el("p", { classe: `constat ${c.niveau}`, texte: insecables(c.message) })));
  session.bloqueIA = constats.some((c) => c.niveau === "bloquant");
  $("telecharger").textContent = `Télécharger le ZIP pour ${ia.nom}`;
  majBouton();
  $("etapes").hidden = true;
  ecrireStockage("derniereIA", id);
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
}

function afficherEtapes(ia) {
  $("titre-etapes").textContent = `Importer dans ${ia.nom}`;
  $("liste-etapes").replaceChildren(...ia.etapes.map((e) => el("li", { texte: insecables(e) })));
  $("notes-ia").replaceChildren(...ia.notes.map((n) => el("li", { texte: insecables(n) })));
  $("ouvrir-ia").textContent = `Ouvrir ${ia.nom}`;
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
  $("retour").addEventListener("click", () => afficherListe(session.skills, false));
  $("case-confiance").addEventListener("change", majBouton);
  $("telecharger").addEventListener("click", telecharger);
  $("ouvrir-ia").addEventListener("click", () => {
    const page = session.ia?.page;
    if (!page) return;
    try { chrome.tabs.create({ url: page }); } catch { window.open(page, "_blank", "noopener"); }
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

brancher();
charger(true);

#!/usr/bin/env python3
"""controle.py : le contrôle avant livraison d'un article (règles de rédaction du pack).

Vérifie ce que la relecture rate le plus souvent, dans un article en
Markdown rédigé par /seo-write :

  structure   un seul H1 ; résumé en tête (citation « > » juste après
              l'introduction, 3 phrases et 60 mots au plus) ; pas de section
              « Conclusion », « En conclusion », « Défis », « Perspectives » ;
              chaque H2 s'ouvre sur une réponse, pas sur une annonce
  style       voix passive avec complément d'agent ; verbes modaux
              (par défaut, sauf « modaux : autorises » dans le fichier de site) ;
              lexique IA et transitions (commun/texte_fr.py) ; participes
              présents déductifs ; annonces (« Dans cet article, nous allons voir »)
  maison      « à Marque », jamais « chez Marque » ; anglicismes d'assurance ;
              formulations et entreprises interdites ; prix de la marque
              (fichier de site, --site) ; --remplacer « avant=après », --interdire
  forme       gras réservé aux notions ; structure en étapes ou checklist
              (sauf --etapes) ; encadré « L'essentiel en 5 points » et CTA de fin
              si le site les demande ; longueur (défaut 800 à 1 500 mots, texte
              visible seulement : sans URL ni bloc méta)
  liens       commun/liens.py : 5 à 9 liens internes, FAQ, doublons, ancres
              face au H1 (--verifier-h1), fin de paragraphe, formules interdites
  typographie point-virgule, tirets cadratin et demi-cadratin (titres compris),
              pourcentage selon le site, espace avant « : ! ? », guillemets
  bloc méta   title et description (via commun/meta.py, en pixels) ; libellés
              « Title : », « Title tag : », « Meta description : », « Méta
              description : » ; tout ce qui suit la ligne « --- » du bloc méta
  trous       chaque {{à compléter}} est compté et listé

Un H2 « Questions fréquentes » suivi directement de H3 n'est pas un défaut.

Les tics d'écriture IA (lexique, triades, rythme) relèvent de /seo-human :
ce script ne les double pas.

Codes de sortie : 0 PRÊT · 2 À REVOIR · 1 erreur d'utilisation.

Exemples :
  python3 controle.py article.md --site joinmedicis.com
  python3 controle.py page.md --site joinmedicis.com --profil glossaire --verifier-h1
  python3 controle.py correction.md --origine avant.md --ancien avant.md    (correction, refonte)
  python3 controle.py article.md --remplacer "chez Assurly=à Assurly" --interdire cash --longueur 1000-1500
"""

import argparse
import json
import re
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
for _c in (ICI.parent / "commun", ICI.parents[2] / "commun"):
    if (_c / "texte_fr.py").exists():
        sys.path.insert(0, str(_c))
        break
import liens as liens_mod  # noqa: E402
import meta  # noqa: E402
import profils  # noqa: E402
import texte_fr as tf  # noqa: E402

SECTIONS_INTERDITES = re.compile(r"^(?:en )?conclusions?\b|^pour conclure|^le mot de la fin|^d[ée]fis\b|^les d[ée]fis"
                                 r"|^perspectives\b|^d[ée]fis et perspectives|^perspectives d'avenir|^en r[ée]sum[ée]\b"
                                 r"|^le futur de|^et demain", re.I)
ANNONCES = re.compile(r"\b(?:dans cet article|dans ce guide|dans cette partie|dans cette section|nous allons (?:voir|"
                      r"d[ée]couvrir|aborder|expliquer)|voyons (?:ensemble|maintenant|comment)|découvrons|"
                      r"vous allez d[ée]couvrir|on fait le point|tour d'horizon)\b", re.I)
MODAUX = re.compile(r"\b(?:peut-[êe]tre|pourr(?:ais|ait|aient|iez|ions)|devr(?:ais|ait|aient|iez|ions)|il semblerai?t|semble(?:rai)?(?:t|nt)?|"
                    r"il se peut|[ée]ventuellement|potentiellement|probablement|sans doute)\b", re.I)
PASSIF_AGENT = re.compile(r"\b(?:est|sont|sera|seront|serait|seraient|était|étaient|a été|ont été|sera)\s+"
                          r"(?:\w+\s+)?\w+(?:é|ée|és|ées|i|ie|is|ies|u|ue|us|ues|it|ite|its|ites)\s+par\s", re.I)
ETAT_GONFLE = re.compile(r"\b(?:se positionne(?:nt)? comme|se pr[ée]sente(?:nt)? comme|s'impose(?:nt)? comme|sert de|servent de|"
                         r"fait office de|offre(?:nt)? une approche|repr[ée]sente(?:nt)? un v[ée]ritable|constitue(?:nt)? un v[ée]ritable|"
                         r"joue(?:nt)? un r[ôo]le (?:cl[ée]|crucial|essentiel|majeur|central))\b", re.I)
PARTICIPE_DEDUCTIF = re.compile(r",\s*(?:renfor[çc]ant|soulignant|illustrant|t[ée]moignant|mettant en (?:lumi[èe]re|avant|[ée]vidence)|"
                                r"refl[ée]tant|confirmant|d[ée]montrant|t[ée]moignant|marquant|ouvrant la voie)\b[^.!?]*[.!?]", re.I)
TRANSITIONS = re.compile(r"\b(?:dans ce contexte|il convient de (?:noter|souligner|rappeler)|il est (?:important|essentiel|"
                         r"crucial|primordial) de (?:noter|souligner|rappeler|comprendre)|force est de constater|"
                         r"en d[ée]finitive|in fine|au final)\b", re.I)
LIENS_ANNONCES = re.compile(r"\b(?:comme (?:expliqu[ée]|vu|d[ée]taill[ée]|indiqu[ée]) dans (?:notre|cet|cet autre|l')\s*(?:article|guide)|"
                            r"(?:consultez|lisez|retrouvez|d[ée]couvrez) (?:notre|nos|cet) (?:article|guide|page)|"
                            r"nous en parlons dans|voir notre article|lire aussi)\b", re.I)
ANCRE_VIDE = re.compile(r"\[(?:ici|cliquez ici|ce lien|cet article|en savoir plus|lire la suite|plus d'infos?)\]\(", re.I)
LIEN = re.compile(r"\[([^\]]+)\]\(([^)\s]+)\)")
TROU = re.compile(r"\{\{[^}]*\}\}")


separer_meta = tf.separer_meta
lire_meta = tf.lire_meta
FAQ = re.compile(r"^(?:questions? (?:fr[ée]quentes?|courantes?)|faq|vos questions)\b", re.I)
ETAPE = re.compile(r"^(?:[ée]tape|step)\s*\d+|^\d+\s*[.)\-:]\s", re.I)
CTA_PROMESSE = re.compile(r"\b(?:gratuit\w*|offert\w*|sans frais|sans engagement|imm[ée]diat\w*|en \d+\s*(?:min|minutes?|h|heures?|jours?)|"
                          r"sous \d+|tarifs?|prix|€|euros?)\b", re.I)

def blocs(corps):
    """Paragraphes avec leur numéro de ligne, titres à part."""
    out, buf, debut = [], [], 0
    for n, ligne in enumerate(corps.splitlines() + [""], 1):
        if not ligne.strip() or re.match(r"^#{1,6}\s", ligne):
            if buf:
                out.append({"ligne": debut, "texte": "\n".join(buf)})
                buf = []
            if ligne.strip():
                out.append({"ligne": n, "titre": ligne.strip()})
            continue
        if not buf:
            debut = n
        buf.append(ligne)
    return out


def ligne_de(corps, idx):
    return corps.count("\n", 0, idx) + 1


def controler(texte, affirmatif=None, remplacer=None, interdire=None, longueur=None, mot_cle="", marque="",
              domaine="", pref_title=None, pref_desc=None, resume=None, h1_gabarit=None, reglages=None, origine=None,
              ancien=None, h1=None, verifier_h1=False, url_page="", etapes=None):
    """Contrôle d'un article. `reglages` vient du fichier de site (commun/profils.py) ;
    les arguments explicites passent devant lui."""
    h1_cibles = h1  # {url: H1} des pages liées ; « h1 » désigne ensuite le H1 de l'article
    r = profils.defauts()
    r.update(reglages or {})
    if affirmatif is not None:
        r["modaux"] = "interdits" if affirmatif else "autorises"
    if marque and marque not in r["marques"]:
        r["marques"] = list(r["marques"]) + [marque]
    if resume is None:
        resume = r["resume"] != "non" and not r["encadre_essentiel"]
    if h1_gabarit is None:
        h1_gabarit = r["h1_attendu"] == "non"
    if etapes is None:
        etapes = r["etapes"] == "oui"
    longueur = longueur or r["longueur"]
    domaine = domaine or r["domaine"]
    corps, bloc_meta = separer_meta(texte)
    constats = []
    decal = tf.decalage(texte)  # lignes de l'en-tête YAML : les numéros renvoient au fichier

    def c(gravite, famille, quoi, ligne=None, conseil=""):
        constats.append({"gravite": gravite, "famille": famille, "constat": quoi,
                         "ligne": ligne + decal if ligne else ligne, "conseil": conseil})

    b = blocs(corps)
    titres = [x for x in b if "titre" in x]
    h1 = [x for x in titres if re.match(r"^#\s", x["titre"])]
    h1_entete = tf.titre_entete(texte)
    if h1_entete and not h1:
        # Fichier de blog (.md, .mdx) : le H1 est le champ title de l'en-tête, pas une ligne « # ».
        h1 = [{"ligne": 1, "titre": "# " + h1_entete}]
    elif h1_gabarit:
        # Texte placé dans une page dont le gabarit porte déjà le H1 (catégorie, fiche produit).
        if h1:
            c("haute", "structure", f"{len(h1)} H1 dans un texte de gabarit (le H1 est déjà dans la page)", h1[0]["ligne"])
    elif len(h1) != 1:
        c("haute", "structure", f"{len(h1)} H1 (un seul attendu)", h1[1]["ligne"] if len(h1) > 1 else None)

    # résumé : une citation « > » avant le premier H2
    premier_h2 = next((i for i, x in enumerate(b) if "titre" in x and re.match(r"^##\s", x["titre"])), len(b))
    avant = b[:premier_h2]
    resumes = [x for x in avant if "texte" in x and all(l.lstrip().startswith(">") for l in x["texte"].splitlines())]
    if resume:
        if not resumes:
            c("haute", "structure", "résumé en tête absent (citation « > » de 3 lignes juste après l'introduction)")
        else:
            txt_resume = re.sub(r"^\s*>\s?", "", resumes[0]["texte"], flags=re.M)
            nph, nmo = len(tf.phrases(txt_resume)), tf.mots(txt_resume)
            if nph > 3 or nmo > 60:
                c("moyenne", "structure", f"résumé trop long ({nph} phrases, {nmo} mots ; 3 lignes maximum)",
                  resumes[0]["ligne"], "Une phrase par idée : de quoi parle l'article, ce que le lecteur en retire.")
            if re.search(r"^\s*>\s*[-*]\s", resumes[0]["texte"], re.M):
                c("basse", "structure", "résumé en liste à puces", resumes[0]["ligne"], "Des phrases simples, pas une liste.")

    # Encadré « L'essentiel en 5 points » juste après l'introduction (si le site le demande).
    if r["encadre_essentiel"]:
        cle = tf.fold(r["encadre_essentiel"])
        trouve = next((i for i, x in enumerate(b[:premier_h2 + 2])
                       if cle in tf.fold(x.get("titre", "") or x.get("texte", "").split("\n")[0])), None)
        if trouve is None:
            c("haute", "structure", f"encadré « {r['encadre_essentiel']} » absent juste après l'introduction")
        else:
            bloc_e = b[trouve] if "texte" in b[trouve] else (b[trouve + 1] if trouve + 1 < len(b) else {"texte": ""})
            points = re.findall(r"^\s*(?:>\s*)?(?:[-*•]|\d+[.)])\s+\S", bloc_e.get("texte", ""), re.M)
            m_nb = re.search(r"(\d+)", r["encadre_essentiel"])
            if m_nb and len(points) != int(m_nb.group(1)):
                c("moyenne", "structure", f"encadré « {r['encadre_essentiel']} » : {len(points)} point(s)", b[trouve]["ligne"])

    etapes_vues = []
    for i, x in enumerate(b):
        if "titre" not in x:
            continue
        nom = re.sub(r"^#+\s*", "", x["titre"]).strip()
        if re.match(r"^#{2,4}\s", x["titre"]) and ETAPE.search(nom):
            etapes_vues.append(x["ligne"])
        if re.match(r"^#{2,3}\s", x["titre"]) and SECTIONS_INTERDITES.search(nom):
            c("haute", "structure", f"section interdite : « {nom} »", x["ligne"],
              "Finir sur une réponse utile ou une action concrète, sans section de clôture.")
        if re.match(r"^##\s", x["titre"]):
            suite = next((y for y in b[i + 1:] if "texte" in y or "titre" in y), None)
            faq_h3 = FAQ.search(nom) and suite is not None and "titre" in suite and re.match(r"^###\s", suite["titre"])
            if faq_h3 or FAQ.search(nom):
                continue  # « Questions fréquentes » : ses questions (H3 ou gras) suivent, normal
            if suite is None or "titre" in suite:
                c("moyenne", "structure", f"« {nom} » ne s'ouvre pas sur un paragraphe de réponse", x["ligne"])
            else:
                premiere = (tf.phrases(suite["texte"]) or [""])[0]
                if ANNONCES.search(premiere) or premiere.rstrip().endswith("?") or len(premiere.split()) > 45:
                    c("moyenne", "structure", f"« {nom} » s'ouvre sans réponse directe : « {premiere[:80]} »",
                      suite["ligne"], "Répondre en 1 à 2 phrases, puis détailler.")

    if len(etapes_vues) >= 2 and not etapes:
        c("moyenne", "structure", f"structure en étapes ({len(etapes_vues)} titres « Étape … »)", etapes_vues[0],
          "Pas de méthode par étapes ni de checklist, sauf demande : des sections qui répondent.")
    if re.search(r"^\s*[-*]\s+\[[ xX]\]\s", corps, re.M) and not etapes:
        c("moyenne", "structure", "liste à cocher (checklist)", None, "Des phrases, pas une checklist, sauf demande.")

    # CTA de fin : une question courte de doute, puis le bouton du site, sans promesse.
    if r["cta_bouton"]:
        fin = [x for x in b if "texte" in x][-3:]
        bouton = next((x for x in reversed(fin) if tf.fold(r["cta_bouton"]) in tf.fold(x["texte"])), None)
        question = next((x for x in reversed(fin) if x["texte"].strip().endswith("?")), None)
        if not bouton or not question:
            c("moyenne", "structure", f"CTA de fin absent : une question courte de doute, puis « {r['cta_bouton']} »")
        else:
            q = question["texte"].strip()
            if len(q.split()) > 15:
                c("moyenne", "structure", f"question du CTA trop longue ({len(q.split())} mots)", question["ligne"],
                  "Une seule question courte de doute.")
            for x in (question, bouton):
                m = CTA_PROMESSE.search(re.sub(re.escape(r["cta_bouton"]), " ", x["texte"], flags=re.I))
                if m:
                    c("moyenne", "structure", f"le CTA promet : « {m.group(0)} »", x["ligne"], "Ni gratuité, ni délai, ni tarif.")

    lignes_corps = corps
    for rx, gravite, famille, quoi, conseil in (
        (ANNONCES, "moyenne", "style", "annonce de plan", "Entrer dans le sujet : la première phrase répond."),
        (PASSIF_AGENT, "basse", "style", "voix passive avec complément d'agent", "Le sujet fait l'action."),
        (PARTICIPE_DEDUCTIF, "moyenne", "style", "participe présent déductif en fin de phrase",
         "Couper : une phrase pour le fait, une pour sa conséquence si elle est prouvée."),
    ):
        for m in rx.finditer(lignes_corps):
            c(gravite, famille, f"{quoi} : « {m.group(0).strip()[:70]} »", ligne_de(lignes_corps, m.start()), conseil)

    # Typographie, style et règles du site partagés (commun/texte_fr.py).
    for x in tf.controles_texte(texte, r, origine):
        constats.append(x)
    for regle in remplacer or []:
        if "=" not in regle:
            continue
        avant_r, apres_r = [x.strip() for x in regle.split("=", 1)]
        for m in re.finditer(re.escape(avant_r), lignes_corps, re.I):
            c("haute", "maison", f"« {m.group(0)} » au lieu de « {apres_r} »", ligne_de(lignes_corps, m.start()))
    for mot in interdire or []:
        for m in re.finditer(r"\b" + re.escape(mot) + r"\b", lignes_corps, re.I):
            c("haute", "maison", f"mot interdit : « {m.group(0)} »", ligne_de(lignes_corps, m.start()))

    # gras (la phrase entière en gras est contrôlée par texte_fr)
    gras = re.findall(r"\*\*([^*]+)\*\*|__([^_]+)__", corps)
    gras = [g[0] or g[1] for g in gras]
    nmots = tf.mots(texte)
    if nmots and len(gras) * 100 / nmots > 1.5 and r["profil"] != "glossaire":
        c("basse", "forme", f"{len(gras)} passages en gras pour {nmots} mots", conseil="Garder le gras pour les notions clés.")

    # liens internes (commun/liens.py)
    lr = liens_mod.analyser(texte, r, ancien, h1_cibles, verifier_h1, url_page, domaine)
    constats.extend(lr["constats"])
    internes = [x for x in lr["liens"] if x["interne"]]

    # longueur : texte visible seulement, la cible précise vient du brief
    if longueur and nmots:
        lo, hi = longueur
        if not lo <= nmots <= hi:
            c("moyenne" if nmots < lo * 0.85 or nmots > hi * 1.15 else "info", "forme", f"{nmots} mots, hors de {lo}-{hi}",
              conseil="Couper le remplissage, ou compléter un manque réel ; la cible précise vient du brief.")

    # typographie restante (hors liens et code) : espace avant « : ! ? », guillemets droits
    # Le texte des liens est masqué : un titre de source en anglais (« Agent Skills in the Wild: … ») n'est pas une faute.
    propre = tf.prose(re.sub(r"\[[^\]\n]*\](?=\()", lambda m: " " * len(m.group(0)), corps))
    for rx, quoi in ((re.compile(r"[^\s\u00a0\u202f(\[«|>*:]([:!?])(?=\s|$)"), "espace manquante avant « : ! ? »"),
                     (re.compile(r'"[^"\n]{2,}"'), "guillemets droits (« »)")):
        for m in rx.finditer(propre):
            c("basse", "typographie", quoi, ligne_de(propre, m.start()))

    trous = [m.group(0) for m in TROU.finditer(texte)]

    meta_r = None
    if bloc_meta:
        mm = lire_meta(bloc_meta)
        meta_r = meta.analyser(mm["title"], mm["description"], mot_cle or mm["mot_cle"], marque,
                               pref_title=pref_title, pref_desc=pref_desc, pourcentage=r["pourcentage"])
        for x in meta_r["constats"]:
            if x["gravite"] in ("haute", "moyenne"):
                c(x["gravite"], "bloc méta", x["constat"], conseil=x["conseil"])
        if h1 and mm["title"]:
            th1 = set(tf.termes(re.sub(r"^#\s*", "", h1[0]["titre"])))
            tt = set(tf.termes(mm["title"]))
            if th1 and len(th1 & tt) / len(th1) < 0.4:
                c("basse", "bloc méta", "title et H1 ne parlent pas du même sujet",
                  conseil="Google réécrit les titles qui ne correspondent pas au titre visible.")
    else:
        c("moyenne", "bloc méta", "bloc méta absent (Title, Meta description, Mot-clé principal, Slug)")

    ordre = {"haute": 0, "moyenne": 1, "basse": 2, "info": 3}
    constats.sort(key=lambda x: (ordre[x["gravite"]], x["ligne"] or 0))
    a_revoir = any(x["gravite"] in ("haute", "moyenne") for x in constats)
    return {"mots": nmots, "liens_internes": len(internes), "gras": len(gras), "trous": trous, "liens": lr["liens"],
            "constats": constats, "meta": meta_r, "verdict": "À REVOIR" if a_revoir else "PRÊT"}


def afficher(r):
    out = [f"CONTRÔLE · {r['mots']} mots · {r['liens_internes']} lien(s) interne(s) · {r['gras']} gras · "
           f"{len(r['trous'])} trou(s)"]
    if r["meta"] and "title_px" in r["meta"]:
        m = r["meta"]
        out.append(f"  title {m['title_car']} car. / {m['title_px']} px"
                   + (f" · description {m['description_car']} car. / {m['description_px']} px" if "description_px" in m else ""))
    for g in ("haute", "moyenne", "basse", "info"):
        lot = [x for x in r["constats"] if x["gravite"] == g]
        if lot:
            out += ["", g.upper()]
            for x in lot:
                ou = f"l.{x['ligne']} " if x["ligne"] else ""
                out.append(f"  [{x['famille']}] {ou}{x['constat']}" + (f"\n      → {x['conseil']}" if x["conseil"] else ""))
    internes = [x for x in r.get("liens", []) if x["interne"]]
    if internes:
        out += ["", "LIENS INTERNES (ancre · URL · H1 de la cible · phrase)"]
        for x in internes:
            h1 = f"« {x['h1']} »" if x["h1_verifie"] else "non vérifié"
            out.append(f"  l.{x['ligne']:<4} « {x['ancre']} » → {x['url'] or '(sans URL)'} · H1 {h1}")
            out.append(f"         {x['phrase'][:150]}")
    if r["trous"]:
        out += ["", "À COMPLÉTER PAR L'UTILISATEUR"] + [f"  {t}" for t in dict.fromkeys(r["trous"])]
    out += ["", f"VERDICT : {r['verdict']}"]
    return "\n".join(out)


def bornes(x, p):
    if not x:
        return None
    m = re.fullmatch(r"\s*(\d+)\s*[-–à]\s*(\d+)\s*", x)
    if not m:
        p.error(f"intervalle illisible : {x} (attendu : 1000-1500)")
    return int(m.group(1)), int(m.group(2))


def main():
    p = argparse.ArgumentParser(description="Contrôle avant livraison d'un article Markdown.")
    p.add_argument("fichier")
    p.add_argument("--site", help="domaine ou fichier de site : ses réglages s'appliquent (commun/profils.py)")
    p.add_argument("--profil", choices=["article", "glossaire", "encyclopedique"], help="remplace le profil du site")
    p.add_argument("--affirmatif", action="store_true", help="(par défaut) signaler les verbes modaux")
    p.add_argument("--modaux-autorises", action="store_true", help="ne pas signaler les verbes modaux")
    p.add_argument("--origine", help="texte d'origine d'une correction : ses modaux sont listés à part")
    p.add_argument("--ancien", help="ancien article (refonte) : toutes ses URL doivent rester")
    p.add_argument("--h1", help="JSON {url: H1} déjà relevés")
    p.add_argument("--verifier-h1", action="store_true", help="lire en ligne le H1 de chaque page liée")
    p.add_argument("--url", default="", help="URL de l'article (un lien vers lui-même est signalé)")
    p.add_argument("--etapes", action="store_true", help="structure en étapes demandée par l'utilisateur")
    p.add_argument("--remplacer", action="append", help="règle maison « avant=après » (répéter)")
    p.add_argument("--interdire", action="append", help="mot interdit (répéter)")
    p.add_argument("--longueur", help="longueur attendue, ex. 800-1000 (défaut : réglage du site, sinon 800-1500)")
    p.add_argument("--mot-cle", default="")
    p.add_argument("--marque", default="")
    p.add_argument("--domaine", default="", help="domaine du site, pour compter les liens internes absolus")
    p.add_argument("--pref-title", default="55-60")
    p.add_argument("--pref-description", default="150-160")
    p.add_argument("--sans-resume", action="store_true", help="le site ne veut pas de résumé en tête")
    p.add_argument("--h1-gabarit", action="store_true",
                   help="texte inséré dans une page dont le gabarit porte déjà le H1 (catégorie, fiche produit) : aucun H1 attendu")
    p.add_argument("--json", action="store_true")
    a = p.parse_args()
    try:
        texte = Path(a.fichier).read_text(encoding="utf-8")
        origine = Path(a.origine).read_text(encoding="utf-8") if a.origine else None
        ancien = Path(a.ancien).read_text(encoding="utf-8") if a.ancien else None
        h1 = json.loads(Path(a.h1).read_text(encoding="utf-8")) if a.h1 else None
    except (OSError, json.JSONDecodeError) as e:
        print(f"Erreur : {e}", file=sys.stderr)
        return 1
    reglages, _ = profils.charger(a.site)
    if a.profil:
        reglages = profils.appliquer_profil(reglages, a.profil)
    r = controler(texte, False if a.modaux_autorises else None, a.remplacer, a.interdire, bornes(a.longueur, p),
                  a.mot_cle, a.marque, a.domaine, bornes(a.pref_title, p), bornes(a.pref_description, p),
                  False if a.sans_resume else None, h1_gabarit=True if a.h1_gabarit else None, reglages=reglages,
                  origine=origine, ancien=ancien, h1=h1, verifier_h1=a.verifier_h1, url_page=a.url,
                  etapes=True if a.etapes else None)
    print(json.dumps(r, ensure_ascii=False, indent=2) if a.json else afficher(r))
    return 0 if r["verdict"] == "PRÊT" else 2


if __name__ == "__main__":
    sys.exit(main())

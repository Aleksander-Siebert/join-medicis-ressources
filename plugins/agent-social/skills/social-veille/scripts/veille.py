#!/usr/bin/env python3
"""veille.py : trie la collecte de la semaine en sujets classés pour /social-veille.

Entrée : la collecte de collecter.py et la configuration (piliers, exclusions,
seuils). Étapes, toutes mesurées, aucune jugée :

  1. fenêtre : élément hors période ou sans date écarté (un élément collé sans
     date est gardé, l'utilisateur l'a choisi cette semaine) ;
  2. exclusions : mots et domaines de la configuration ;
  3. pertinence : chaque élément comparé aux expressions des piliers, en
     français (accents, pluriels, mots vides retirés), titre plus fort que
     résumé ; sous le seuil, écarté ;
  4. doublons : même adresse (paramètres de suivi retirés), puis titres
     presque identiques ;
  5. sujets : éléments regroupés par histoire (termes rares partagés) ;
  6. score de chaque sujet (0 à 100) : pertinence, nombre de sources,
     engagement connu, fraîcheur ; un engagement inconnu n'est pas un zéro ;
  7. seuil de confiance : « solide » ou « signal faible » ; aucun sujet solide,
     la sortie le dit ;
  8. déjà vu : un sujet proche d'une idée de la file (idees.json) l'indique.

Méthode et formules : references/classement.md. Le classement de
last30days (Matt Van Horn, MIT) a inspiré l'engagement en logarithme par
plateforme, le dédoublonnage en deux temps, le plafond par source et le
seuil de confiance ; le code est réécrit.

Sans dépendance (Python 3.9+).

Exemples :
  python3 scripts/veille.py collecte.json --config veille.json
  python3 scripts/veille.py collecte.json --config veille.json --idees idees.json --sortie veille-2026-12-07.md --json veille.json.out
"""

import argparse
import datetime as dt
import json
import math
import re
import sys
import urllib.parse
from collections import Counter
from pathlib import Path

ICI = Path(__file__).resolve().parent
for c in (ICI.parent / "commun", ICI.parents[2] / "commun"):
    if (c / "texte_fr.py").exists():
        sys.path.insert(0, str(c))
        break
import texte_fr  # noqa: E402

# Pertinence (0 à 1) d'un élément pour une expression de pilier.
P_TITRE_COMPLET = 1.0     # tous les termes de l'expression dans le titre
P_TEXTE_COMPLET = 0.8     # tous dans titre + résumé
P_PARTIEL = 0.5           # au moins 2 termes sur 3 (expression de 2 termes ou plus)
P_MOT_TITRE = 0.7         # expression d'un seul terme, dans le titre
P_MOT_TEXTE = 0.45        # expression d'un seul terme, dans le résumé seulement
SEUIL_PERTINENCE = 0.5    # sous ce seuil, l'élément est hors sujet

P_AUTRE_LANGUE = 0.85     # élément dans une autre langue que celle de la config (sauf source primaire)

SEUIL_DOUBLON = 0.7       # titres presque identiques
SEUIL_HISTOIRE = 0.34     # titres qui parlent de la même histoire
PREFIXE_HISTOIRE = 7      # termes comparés sur leurs 7 premières lettres pour regrouper (« cryptanalysis », « cryptanalytic »)
MAX_PAR_SOURCE = 3        # éléments d'une même source gardés dans un sujet

POIDS = {"pertinence": 0.45, "couverture": 0.20, "engagement": 0.20, "fraicheur": 0.15}
SOLIDE_PERTINENCE = 0.7
SOLIDE_ENGAGEMENT = 0.5

# Engagement : moyenne pondérée de log(1 + compteur), rapportée à une
# référence par plateforme (valeur de log(1 + n) qui vaut 1). Repris de
# last30days (lib/signals.py) ; à recalibrer sur des semaines françaises.
ENGAGEMENT = {
    "hn": ({"points": 0.55, "commentaires": 0.45}, 6.2),
    "reddit": ({"points": 0.5, "likes": 0.5, "commentaires": 0.35, "partages": 0.15}, 7.6),
    "linkedin": ({"likes": 0.55, "commentaires": 0.30, "partages": 0.15, "reposts": 0.15}, 7.6),
    "x": ({"likes": 0.55, "reposts": 0.25, "commentaires": 0.15, "citations": 0.05, "signets": 0.05}, 9.2),
    "youtube": ({"vues": 0.45, "likes": 0.32, "commentaires": 0.23}, 11.5),
}

PARAMS_SUIVI = re.compile(r"^(utm_\w+|fbclid|gclid|mc_cid|mc_eid|ref|ref_src|igshid|xtor|at_\w+|s|t|si)$", re.I)


# --------------------------------------------------------------------------
# Mesures élémentaires


def lire_date(s):
    if not s:
        return None
    try:
        d = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
    except ValueError:
        return None
    return d if d.tzinfo else d.replace(tzinfo=dt.timezone.utc)


def normaliser_url(url):
    """Adresse comparable : sans www, m., paramètres de suivi, ancre ni barre finale."""
    if not url:
        return ""
    try:
        s = urllib.parse.urlsplit(url.strip())
    except ValueError:
        return url.strip().lower()
    hote = re.sub(r"^(www|m|amp|old)\.", "", (s.hostname or "").lower())
    params = sorted((k, v) for k, v in urllib.parse.parse_qsl(s.query, keep_blank_values=True) if not PARAMS_SUIVI.match(k))
    chemin = re.sub(r"/(amp/?)?$", "", s.path) or ""
    q = urllib.parse.urlencode(params)
    return f"{hote}{chemin}" + (f"?{q}" if q else "")


MOTS_FR = set("le la les des du un une et est pour dans avec sur qui que pas plus par ce cette ses son au aux en ne se nous vous ils elle".split())
MOTS_EN = set("the a an and is are for in on with to of that this it its by from as at be was will can how why what you your".split())


def langue(texte):
    """« fr », « en » ou None : compte des mots outils de chaque langue."""
    mots = [texte_fr.fold(m) for m in re.findall(r"[A-Za-zÀ-ÿ']+", texte)]
    fr = sum(m in MOTS_FR for m in mots)
    en = sum(m in MOTS_EN for m in mots)
    if fr + en < 2:
        return None
    return "fr" if fr > en else "en" if en > fr else None


def pertinence(el, piliers):
    """(score 0-1, pilier, expression) : la meilleure correspondance de l'élément."""
    t_titre = set(texte_fr.termes(el.get("titre", "")))
    t_tout = t_titre | set(texte_fr.termes(el.get("resume", "")))
    meilleur = (0.0, None, None)
    for p in piliers:
        for expr in p.get("expressions", []):
            e = list(dict.fromkeys(texte_fr.termes(expr)))
            if not e:
                continue
            n = len(e)
            dans_titre = sum(x in t_titre for x in e)
            dans_tout = sum(x in t_tout for x in e)
            if n == 1:
                s = P_MOT_TITRE if dans_titre else (P_MOT_TEXTE if dans_tout else 0.0)
            elif dans_titre == n:
                s = P_TITRE_COMPLET
            elif dans_tout == n:
                s = P_TEXTE_COMPLET
            elif dans_tout / n >= 2 / 3:
                s = P_PARTIEL
            else:
                s = 0.0
            if s > meilleur[0]:
                meilleur = (s, p.get("nom"), expr)
    return meilleur


def engagement(el, references=None):
    """Engagement de 0 à 1, ou None s'il est inconnu (article de flux : inconnu, pas zéro)."""
    comptes = el.get("engagement") or {}
    regle = ENGAGEMENT.get(el.get("type"))
    if not comptes or not regle:
        return None
    poids, ref = regle
    if references and el.get("type") in references:
        ref = float(references[el["type"]])
    total_poids = sum(w for k, w in poids.items() if k in comptes)
    if not total_poids:
        return None
    brut = sum(w * math.log1p(max(0, comptes[k])) for k, w in poids.items() if k in comptes) / total_poids
    return round(min(1.0, brut / ref), 3)


def fraicheur(date, fin, jours):
    if date is None:
        return 0.5
    age = max(0.0, (fin - date).total_seconds() / 86400)
    return round(max(0.0, 1 - age / max(1, jours)), 3)


# --------------------------------------------------------------------------
# Étapes


def filtrer(collecte, cfg, maintenant=None):
    """Renvoie (éléments gardés, compteurs d'écartés)."""
    f = collecte["fenetre"]
    debut, fin = lire_date(f["debut"]), lire_date(f["fin"])
    exclus_mots = [texte_fr.fold(m) for m in cfg.get("exclure", {}).get("mots", []) if m.strip()]
    exclus_dom = [d.lower().lstrip(".") for d in cfg.get("exclure", {}).get("domaines", []) if d.strip()]
    seuil = float(cfg.get("seuils", {}).get("pertinence", SEUIL_PERTINENCE))
    ecartes = Counter()
    hors = sum(s.get("hors_fenetre", 0) for s in collecte.get("sources", []))
    if hors:
        ecartes["hors fenêtre"] = hors      # retirés dès la collecte, comptés par source
    gardes = []
    for el in collecte["elements"]:
        d = lire_date(el.get("date"))
        if d is None and el.get("origine", "flux") == "flux":
            ecartes["sans date"] += 1
            continue
        if d is not None and (d < debut or d > fin + dt.timedelta(days=1)):
            ecartes["hors fenêtre"] += 1
            continue
        texte = texte_fr.fold(el.get("titre", "") + " " + el.get("resume", ""))
        if any(re.search(r"\b" + re.escape(m) + r"\b", texte) for m in exclus_mots):
            ecartes["mot exclu"] += 1
            continue
        if any(el.get("domaine", "") == d_ or el.get("domaine", "").endswith("." + d_) for d_ in exclus_dom):
            ecartes["domaine exclu"] += 1
            continue
        s, pilier, expr = pertinence(el, cfg["piliers"])
        # Langue détectée par les mots outils ; titre trop court : langue déclarée de la source.
        lang = langue(el.get("titre", "") + " " + el.get("resume", "")) or el.get("langue_source")
        if lang and lang != cfg.get("langue", "fr") and not el.get("primaire"):
            s = round(s * P_AUTRE_LANGUE, 3)
        if s < seuil:
            ecartes["hors sujet"] += 1
            continue
        el = dict(el, _date=d, pertinence=s, pilier=pilier, expression=expr, langue=lang,
                  engagement_norm=engagement(el, cfg.get("references_engagement")))
        gardes.append(el)
    return gardes, ecartes


def dedoublonner(elements):
    """Même adresse, puis titres presque identiques. Le doublon enrichit l'original."""
    par_url, sortie = {}, []
    doublons = 0
    for el in sorted(elements, key=lambda e: (-(e["engagement_norm"] or 0), e["_date"] or dt.datetime.max.replace(tzinfo=dt.timezone.utc))):
        cle = normaliser_url(el.get("url"))
        if cle and cle in par_url:
            garde = par_url[cle]
            garde.setdefault("aussi", []).append(el["source"])
            doublons += 1
            continue
        proche = next((g for g in sortie if texte_fr.similarite(g["titre"], el["titre"]) >= SEUIL_DOUBLON
                       and g.get("domaine") == el.get("domaine")), None)
        if proche:
            proche.setdefault("aussi", []).append(el["source"])
            doublons += 1
            continue
        if cle:
            par_url[cle] = el
        sortie.append(el)
    return sortie, doublons


def regrouper(elements):
    """Sujets : regroupement glouton autour des éléments les plus pertinents.

    Deux titres parlent de la même histoire s'ils partagent assez de termes
    rares de la semaine (cosinus TF-IDF) ou de termes tout court (Jaccard).
    """
    def court(ts):
        return [x[:PREFIXE_HISTOIRE] for x in ts]
    termes = [court(texte_fr.termes(e["titre"] + " " + " ".join(e.get("resume", "").split()[:25]))) for e in elements]
    termes_titre = [court(texte_fr.termes(e["titre"])) for e in elements]
    vecs = texte_fr.vecteurs(termes)
    ordre = sorted(range(len(elements)), key=lambda i: (-elements[i]["pertinence"], -(elements[i]["engagement_norm"] or 0)))
    sujets = []
    for i in ordre:
        place = None
        for s in sujets:
            # Lien simple : l'élément rejoint le sujet s'il est proche d'un de ses membres.
            sim = max(max(texte_fr.cosinus(vecs[i], vecs[r]), texte_fr.jaccard(termes_titre[i], termes_titre[r])) for r in s["indices"])
            if sim >= SEUIL_HISTOIRE:
                place = s
                break
        if place is None:
            sujets.append({"indices": [i]})
        else:
            place["indices"].append(i)
    return [[elements[i] for i in s["indices"]] for s in sujets]


def noter(groupe, fin, jours, cfg):
    """Score d'un sujet et ses composantes."""
    poids = dict(POIDS, **cfg.get("seuils", {}).get("poids", {}))
    par_source = Counter()
    garde = []
    for e in groupe:
        if par_source[e["source"]] < MAX_PAR_SOURCE:
            garde.append(e)
        par_source[e["source"]] += 1
    domaines = {e.get("domaine") or e["source"] for e in groupe}
    sources = {e["source"] for e in groupe} | {s for e in groupe for s in e.get("aussi", [])}
    P = max(e["pertinence"] for e in groupe)
    C = min(1.0, (len(sources) - 1) / 3)
    engs = [e["engagement_norm"] for e in groupe if e["engagement_norm"] is not None]
    E = max(engs) if engs else None
    dates = [e["_date"] for e in groupe if e["_date"]]
    F = fraicheur(max(dates) if dates else None, fin, jours)
    composantes = {"pertinence": P, "couverture": C, "engagement": E, "fraicheur": F}
    actifs = {k: w for k, w in poids.items() if composantes[k] is not None}
    total = sum(actifs.values())
    score = round(100 * sum(w * composantes[k] for k, w in actifs.items()) / total)
    primaire = any(e.get("primaire") for e in groupe)
    s_pert = float(cfg.get("seuils", {}).get("solide_pertinence", SOLIDE_PERTINENCE))
    appui = len(sources) >= 2 or (E is not None and E >= SOLIDE_ENGAGEMENT) or primaire
    confiance = "solide" if P >= s_pert and appui else "piste" if P >= s_pert else "faible"
    rep = max(groupe, key=lambda e: (e["pertinence"], e.get("primaire", False), e["engagement_norm"] or 0))
    piliers = Counter(e["pilier"] for e in groupe)
    return {
        "titre": rep["titre"],
        "pilier": piliers.most_common(1)[0][0],
        "score": score,
        "confiance": confiance,
        "composantes": composantes,
        "nb_sources": len(sources),
        "sources": sorted(sources),
        "domaines": sorted(d for d in domaines if d),
        "primaire": primaire,
        "plus_recent": max(dates).date().isoformat() if dates else None,
        "elements": [
            {k: e.get(k) for k in ("titre", "source", "url", "date", "type", "engagement", "pertinence", "expression", "suspect", "discussion", "origine")}
            | {"engagement_norm": e["engagement_norm"]}
            for e in sorted(garde, key=lambda e: (-e["pertinence"], e["_date"] or fin))
        ],
        "suspect": any(e.get("suspect") for e in groupe),
    }


def deja_vu(sujet, idees):
    """Idée de la file proche du sujet : même preuve (adresse) ou titre proche."""
    urls = {normaliser_url(e["url"]) for e in sujet["elements"] if e.get("url")}
    meilleure, sim_max = None, 0.0
    for i in idees:
        preuves = {normaliser_url(p.get("url", "")) for p in i.get("preuves", [])}
        sim = 1.0 if urls & preuves else texte_fr.similarite(sujet["titre"], i.get("titre", ""))
        if sim > sim_max:
            meilleure, sim_max = i, sim
    if meilleure is None or sim_max < 0.5:
        return None
    return {"id": meilleure.get("id"), "titre": meilleure.get("titre"), "statut": meilleure.get("statut"),
            "vu": meilleure.get("vu", 1), "publie_le": meilleure.get("publie_le")}


def analyser(collecte, cfg, idees=None):
    f = collecte["fenetre"]
    fin, jours = lire_date(f["fin"]), int(f["jours"])
    gardes, ecartes = filtrer(collecte, cfg)
    uniques, doublons = dedoublonner(gardes)
    sujets = [noter(g, fin, jours, cfg) for g in regrouper(uniques)]
    for s in sujets:
        s["deja_vu"] = deja_vu(s, idees or [])
        s["deja_traite"] = bool(s["deja_vu"] and s["deja_vu"]["statut"] in ("publiee", "programmee"))
    rang = {"solide": 0, "piste": 1, "faible": 2}
    sujets.sort(key=lambda s: (s["deja_traite"], rang[s["confiance"]], -s["score"]))
    return {
        "outil": "veille.py",
        "fenetre": f,
        "sources": collecte.get("sources", []),
        "compteurs": {
            "collectes": len(collecte["elements"]) + sum(s.get("hors_fenetre", 0) for s in collecte.get("sources", [])),
            "ecartes": dict(ecartes),
            "doublons": doublons,
            "retenus": len(uniques),
            "sujets": len(sujets),
            "solides": sum(s["confiance"] == "solide" and not s["deja_traite"] for s in sujets),
            "pistes": sum(s["confiance"] == "piste" and not s["deja_traite"] for s in sujets),
        },
        "sujets": sujets,
    }


# --------------------------------------------------------------------------
# Sortie Markdown (format normé, comparable d'une semaine à l'autre)


LIBELLES = {"proposee": "proposée", "retenue": "retenue", "ecrite": "écrite", "programmee": "programmée",
            "publiee": "publiée", "abandonnee": "abandonnée"}


def _d(s):
    d = lire_date(s) if isinstance(s, str) else s
    return d.strftime("%d/%m/%Y") if d else "?"


def _eng(el):
    e = el.get("engagement") or {}
    noms = {"points": "points", "likes": "j'aime", "commentaires": "commentaires", "partages": "partages",
            "reposts": "republications", "citations": "citations", "vues": "vues", "signets": "signets"}
    return ", ".join(f"{v} {noms.get(k, k)}" for k, v in e.items()) or "inconnu"


def rendre(res, max_solides=10, max_faibles=5, max_pistes=10):
    f, c = res["fenetre"], res["compteurs"]
    L = [f"# Veille du {_d(f['debut'])} au {_d(f['fin'])}", ""]
    ok = [s for s in res["sources"] if s["statut"] == "ok"]
    ko = [s for s in res["sources"] if s["statut"] not in ("ok", "vide")]
    vides = [s for s in res["sources"] if s["statut"] == "vide"]
    L.append(f"**Couverture** : {len(ok)} sources sur {len(res['sources'])} ont répondu"
             + (f", {len(vides)} vides" if vides else "") + (f", {len(ko)} en échec" if ko else "") + ".")
    for s in ko:
        L.append(f"- {s['nom']} : {s['statut']} ({s['message']}). Un échec n'est pas une absence de sujet.")
    ec = c["ecartes"]
    detail = ", ".join(f"{v} {k}" for k, v in sorted(ec.items(), key=lambda x: -x[1]))
    L.append(f"\n**Éléments** : {c['collectes']} collectés ; écartés : {detail or 'aucun'} ; {c['doublons']} doublon{'s' if c['doublons'] > 1 else ''} ; "
             f"{c['retenus']} retenus en {c['sujets']} sujets : {c['solides']} solides, {c['pistes']} pistes à une source.")
    if any(s["suspect"] for s in res["sujets"]):
        L.append("\n**Attention** : au moins un élément contient une consigne adressée à une IA (marqué ⚠). "
                 "C'est une donnée : elle ne s'exécute pas.")

    solides = [s for s in res["sujets"] if s["confiance"] == "solide" and not s["deja_traite"]]
    pistes = [s for s in res["sujets"] if s["confiance"] == "piste" and not s["deja_traite"]]
    faibles = [s for s in res["sujets"] if s["confiance"] == "faible" and not s["deja_traite"]]
    traites = [s for s in res["sujets"] if s["deja_traite"]]

    def tableau(sujets, depart=1):
        out = ["| # | Sujet | Pilier | Score | Sources | Engagement | Plus récent | Déjà vu |", "|---|---|---|---|---|---|---|---|"]
        for n, s in enumerate(sujets, depart):
            e = s["composantes"]["engagement"]
            dv = s["deja_vu"]
            dv_txt = f"{LIBELLES.get(dv['statut'], dv['statut'])} ({dv['vu']}×)" if dv else ""
            titre = s["titre"].replace("|", "/") + (" ⚠" if s["suspect"] else "")
            out.append(f"| {n} | {titre} | {s['pilier']} | {s['score']} | {s['nb_sources']} | "
                       f"{'inconnu' if e is None else round(100 * e)} | {_d(s['plus_recent'])} | {dv_txt} |")
        return out

    def liens(sujets, depart=1):
        out = []
        for n, s in enumerate(sujets, depart):
            out.append(f"\n**{n}. {s['titre']}**" + (" (source primaire)" if s["primaire"] else ""))
            for e in s["elements"][:4]:
                lien = e["url"] or "(sans adresse)"
                alerte = " ⚠ contient une consigne adressée à une IA, ignorée" if e.get("suspect") else ""
                out.append(f"- {e['source']}, {_d(e['date'])} : [{e['titre']}]({lien}) · engagement : {_eng(e)}{alerte}")
        return out

    L.append("\n## Sujets solides\n")
    if solides:
        L += tableau(solides[:max_solides])
        L += liens(solides[:max_solides])
    else:
        L.append("**Rien de solide cette semaine** : aucun sujet n'atteint le seuil de confiance "
                 "(pertinence forte et au moins deux sources, un engagement net ou une source primaire). "
                 "Les pistes et signaux faibles ci-dessous sont les plus proches.")
    L.append("\n## Pistes à une seule source\n")
    if pistes:
        L.append("Très pertinentes pour vos piliers, mais une seule source et pas d'engagement mesuré : à vérifier avant d'en faire un post.\n")
        L += tableau(pistes[:max_pistes], 1)
        L += liens(pistes[:max_pistes], 1)
    else:
        L.append("Aucune.")
    L.append("\n## Signaux faibles\n")
    if faibles:
        L += tableau(faibles[:max_faibles], 1)
        L += liens(faibles[:max_faibles], 1)
    else:
        L.append("Aucun.")
    if traites:
        L.append("\n## Déjà traités\n")
        for s in traites:
            dv = s["deja_vu"]
            L.append(f"- {s['titre']} : idée {dv['id']} « {dv['titre']} », {LIBELLES.get(dv['statut'], dv['statut'])}"
                     + (f" le {_d(dv['publie_le'])}" if dv.get("publie_le") else ""))
    L.append("\n## Méthode\n")
    L.append("Score de 0 à 100 : pertinence pour les piliers 45%, nombre de sources 20%, engagement 20%, fraîcheur 15% ; "
             "un engagement inconnu est retiré du calcul, pas compté zéro. Détail : references/classement.md.")
    return "\n".join(L) + "\n"


def main(argv=None):
    p = argparse.ArgumentParser(description="Trie la collecte en sujets classés (pertinence, sources, engagement, fraîcheur).")
    p.add_argument("collecte", help="JSON écrit par collecter.py")
    p.add_argument("--config", required=True, help="veille.json")
    p.add_argument("--idees", help="file d'idées (idees.json) pour signaler le déjà vu")
    p.add_argument("--sortie", help="rapport Markdown à écrire (sinon affiché)")
    p.add_argument("--json", dest="sortie_json", help="résultat complet en JSON (pour l'IA)")
    p.add_argument("--max", type=int, default=10, help="sujets solides affichés (défaut 10)")
    a = p.parse_args(argv)

    try:
        collecte = json.loads(Path(a.collecte).read_text(encoding="utf-8"))
        cfg = json.loads(Path(a.config).read_text(encoding="utf-8"))
    except FileNotFoundError as e:
        raise SystemExit(f"Fichier introuvable : {e.filename}")
    except json.JSONDecodeError as e:
        raise SystemExit(f"JSON invalide ligne {e.lineno} ({e.msg})")
    if "elements" not in collecte or "fenetre" not in collecte:
        raise SystemExit(f"{a.collecte} n'est pas une collecte de collecter.py")
    idees = []
    if a.idees and Path(a.idees).exists():
        idees = json.loads(Path(a.idees).read_text(encoding="utf-8")).get("idees", [])

    res = analyser(collecte, cfg, idees)
    md = rendre(res, a.max, max_pistes=a.max)
    if a.sortie:
        Path(a.sortie).write_text(md, encoding="utf-8")
        c = res["compteurs"]
        print(f"{c['sujets']} sujets, {c['solides']} solides → {a.sortie}")
    else:
        print(md)
    if a.sortie_json:
        Path(a.sortie_json).write_text(json.dumps(res, ensure_ascii=False, indent=1, default=str) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())

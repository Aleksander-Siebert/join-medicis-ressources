#!/usr/bin/env python3
"""État du dossier d'un projet Founder (Python 3, sans dépendance).

  etat.py DOSSIER        état de founder/ : fichiers présents, faits
                         utilisables, trous, fichiers périmés, questions
                         ouvertes, Skill suivant
  etat.py FICHIER […]    état d'un ou plusieurs fichiers (projet.md, …)

Un fait n'est « utilisable » que s'il est LIVE, daté et sourcé, sans trou
{{à compléter}}. Un modèle vide n'a donc jamais de bonne note. Un fichier
est « périmé » quand un fichier dont il dépend a été mis à jour après lui
(exemple : finances.md plus ancien qu'offre.md).

Options : --aujourdhui AAAA-MM-JJ (date de référence, pour les tests),
--jours N (âge maximal d'un fait LIVE, 90 par défaut), --json.

Codes de sortie : 0 rien à revoir · 2 à revoir · 3 vide ou absent ·
1 erreur d'usage. Un dossier absent n'est pas une erreur : c'est le premier
passage, et la sortie dit quel Skill le crée.

Exemples :
  python3 commun/etat.py founder/
  python3 commun/etat.py founder/projet.md --aujourdhui 2026-12-02 --json
"""
import argparse
import datetime as dt
import json
import re
import sys
import unicodedata
from pathlib import Path

ETIQUETTES = {"LIVE": "LIVE", "A CONFIRMER": "À CONFIRMER", "RETIRE": "RETIRÉ"}
MOIS = {"janvier": 1, "fevrier": 2, "mars": 3, "avril": 4, "mai": 5, "juin": 6, "juillet": 7,
        "aout": 8, "septembre": 9, "octobre": 10, "novembre": 11, "decembre": 12,
        "janv": 1, "fevr": 2, "avr": 4, "juil": 7, "sept": 9, "oct": 10, "nov": 11, "dec": 12}

# Fichiers du dossier, dans l'ordre du parcours : (fichier, Skill qui l'écrit, fichiers dont il dépend)
PARCOURS = [
    ("projet.md", "/founder-grill", []),
    ("conseil.md", "/founder-conseil", ["projet.md"]),
    ("marche.md", "/founder-marche", ["projet.md"]),
    ("clients.md", "/founder-clients", ["projet.md", "marche.md"]),
    ("offre.md", "/founder-offre", ["projet.md", "marche.md", "clients.md"]),
    ("finances.md", "/founder-finances", ["projet.md", "offre.md"]),
    ("traction.md", "/founder-traction", ["clients.md", "offre.md", "finances.md"]),
    ("lancement.md", "/founder-lancement", ["offre.md", "finances.md", "traction.md"]),
    ("dossier.md", "/founder-dossier", ["projet.md", "marche.md", "clients.md", "offre.md",
                                        "finances.md", "traction.md", "lancement.md"]),
]
SKILL_DE = {f: s for f, s, _ in PARCOURS}


def plier(s):
    """Minuscules sans accents, pour comparer des libellés."""
    s = unicodedata.normalize("NFD", s or "")
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower().strip()


def etiquette(cellule):
    """« LIVE », « À CONFIRMER », « RETIRÉ » ou None."""
    c = plier(cellule).upper().replace("*", "").strip()
    return ETIQUETTES.get(c)


def lire_date(texte):
    """Lit 02/12/2026, 2026-12-02, 2 décembre 2026, 2 déc. 2026 ou décembre 2026."""
    t = plier(texte)
    m = re.search(r"\b(\d{1,2})/(\d{1,2})/(\d{4})\b", t)
    if m:
        j, mo, a = map(int, m.groups())
        return _date(a, mo, j)
    m = re.search(r"\b(\d{4})-(\d{2})-(\d{2})\b", t)
    if m:
        a, mo, j = map(int, m.groups())
        return _date(a, mo, j)
    m = re.search(r"\b(?:(\d{1,2})(?:er)?\s+)?([a-z]+)\.?\s+(\d{4})\b", t)
    if m and m.group(2) in MOIS:
        return _date(int(m.group(3)), MOIS[m.group(2)], int(m.group(1) or 1))
    return None


def _date(a, mo, j):
    try:
        return dt.date(a, mo, j)
    except ValueError:
        return None


def cellules(ligne):
    ligne = ligne.strip()
    if not (ligne.startswith("|") and ligne.endswith("|")):
        return None
    return [c.strip() for c in ligne[1:-1].split("|")]


def tableaux(texte):
    """Liste de (titre de section, en-têtes, lignes) pour chaque tableau."""
    res, section, lignes = [], "", texte.splitlines()
    i = 0
    while i < len(lignes):
        l = lignes[i]
        if l.startswith("#"):
            section = l.lstrip("#").strip()
        c = cellules(l)
        if c and i + 1 < len(lignes) and re.match(r"^\|(\s*:?-+:?\s*\|)+\s*$", lignes[i + 1].strip()):
            entetes, corps = c, []
            i += 2
            while i < len(lignes) and cellules(lignes[i]) is not None:
                corps.append(cellules(lignes[i]))
                i += 1
            res.append((section, entetes, corps))
            continue
        i += 1
    return res


def entete(texte, libelle):
    """Valeur d'une ligne d'en-tête « - libellé : valeur »."""
    m = re.search(rf"^-\s*{libelle}\s*:\s*(.*)$", texte, re.M | re.I)
    return m.group(1).strip() if m else ""


def analyser(texte, aujourdhui, jours):
    """Compte les faits d'un fichier : utilisables, à revoir, retirés, vides, trous."""
    lignes, problemes, ouvertes = [], [], 0
    for section, entetes, corps in tableaux(texte):
        noms = [plier(e) for e in entetes]
        if "etiquette" not in noms or "sens" in noms:
            continue  # tableau sans étiquette, ou légende des étiquettes
        i_et = noms.index("etiquette")
        i_au = noms.index("au") if "au" in noms else None
        i_src = noms.index("source") if "source" in noms else None
        exclus = {i_et, i_au, i_src}
        if noms[0] == "fait":
            exclus.add(0)
        question = "questions ouvertes" in plier(section)
        for cel in corps:
            cel = cel + [""] * (len(entetes) - len(cel))
            libelle = cel[0].rstrip(" :") or entetes[0]
            contenu = [cel[k] for k in range(len(entetes)) if k not in exclus and cel[k].strip()]
            et = etiquette(cel[i_et])
            if not contenu and not et:
                lignes.append({"section": section, "fait": libelle, "statut": "vide"})
                continue
            if question and et != "RETIRÉ" and "{{" not in cel[0]:
                ouvertes += 1
            d = lire_date(cel[i_au]) if i_au is not None else None
            l = {"section": section, "fait": libelle, "etiquette": et,
                 "date": d.isoformat() if d else None,
                 "source": bool(i_src is not None and cel[i_src].strip()),
                 "trou": any("{{" in c for c in contenu)}
            defauts = []
            if not et:
                defauts.append("sans étiquette")
            if i_au is not None and not d:
                defauts.append("sans date")
            if i_src is not None and not l["source"] and et != "RETIRÉ":
                defauts.append("sans source")
            if d and et == "LIVE" and (aujourdhui - d).days > jours:
                defauts.append(f"daté de plus de {jours} jours")
            if l["trou"]:
                defauts.append("trou à compléter")
            if et == "À CONFIRMER":
                defauts.append("à confirmer")
            l["defauts"] = defauts
            l["statut"] = "utilisable" if et == "LIVE" and not defauts else (
                "retiré" if et == "RETIRÉ" else "à revoir")
            lignes.append(l)

    relecture = lire_date(entete(texte, "prochaine relecture"))
    if relecture and relecture < aujourdhui:
        problemes.append(f"relecture prévue le {relecture.strftime('%d/%m/%Y')} : dépassée")
    remplies = [l for l in lignes if l["statut"] != "vide"]
    rempli = plier(entete(texte, "rempli")) == "oui"
    maj = lire_date(entete(texte, "mis a jour le") or entete(texte, "mis à jour le"))
    return {
        "rempli": rempli,
        "mis_a_jour": maj.isoformat() if maj else None,
        "lignes": len(lignes),
        "remplies": len(remplies),
        "utilisables": sum(1 for l in lignes if l["statut"] == "utilisable"),
        "a_revoir": sum(1 for l in lignes if l["statut"] == "à revoir"),
        "retirees": sum(1 for l in lignes if l["statut"] == "retiré"),
        "vides": len(lignes) - len(remplies),
        "trous": len(re.findall(r"\{\{\s*à compléter", texte)),
        "questions_ouvertes": ouvertes,
        "suivant_declare": _suivant_declare(texte),
        "problemes": problemes,
        "details": [l for l in remplies if l.get("defauts")],
    }


def _suivant_declare(texte):
    """Skill suivant écrit par le diagnostic de projet.md (ligne « Skill suivant »), s'il y en a un."""
    for section, entetes, corps in tableaux(texte):
        for cel in corps:
            if cel and plier(cel[0]).startswith("skill suivant") and len(cel) > 1:
                m = re.search(r"/founder-[a-z]+", cel[1])
                if m:
                    return m.group(0)
    return None


def verdict(r):
    if not r["remplies"] or not r["rempli"]:
        return "vide", 3
    if r["a_revoir"] or r["problemes"] or r["vides"] or r["trous"]:
        return "à revoir", 2
    return "à jour", 0


def etat_dossier(dossier, aujourdhui, jours):
    """État de tout le dossier founder/ : fichiers, périmés, Skill suivant."""
    fichiers, perimes = {}, []
    for nom, skill, _ in PARCOURS:
        p = dossier / nom
        if p.exists():
            r = analyser(p.read_text(encoding="utf-8"), aujourdhui, jours)
            r["verdict"], _ = verdict(r)
            fichiers[nom] = r
    for nom, skill, deps in PARCOURS:
        r = fichiers.get(nom)
        if not r or not r["mis_a_jour"]:
            continue
        for dep in deps:
            rd = fichiers.get(dep)
            if rd and rd["mis_a_jour"] and rd["mis_a_jour"] > r["mis_a_jour"]:
                perimes.append({"fichier": nom, "depend_de": dep, "skill": skill,
                                "date": r["mis_a_jour"], "date_dep": rd["mis_a_jour"]})
                break
    suivant, raison = prochain(fichiers, perimes)
    codes = [verdict(r)[1] for r in fichiers.values()]
    code = 3 if "projet.md" not in fichiers or fichiers["projet.md"]["verdict"] == "vide" else max(codes + [2 if perimes else 0])
    return {"dossier": str(dossier), "fichiers": fichiers, "absents": [n for n, _, _ in PARCOURS if n not in fichiers],
            "perimes": perimes, "suivant": suivant, "raison": raison,
            "verdict": {0: "à jour", 2: "à revoir", 3: "vide"}[code]}, code


def absent(chemin):
    """Un chemin qui n'existe pas : premier passage, fichier pas encore écrit, ou chemin mal tapé."""
    nom = Path(chemin).name
    if nom in SKILL_DE:
        skill = SKILL_DE[nom]
        return {"fichier": chemin, "verdict": "absent", "message": f"pas encore écrit, {skill} le crée",
                "suivant": skill, "raison": f"{nom} n'existe pas encore"}
    if Path(chemin).suffix:
        return {"fichier": chemin, "verdict": "absent", "suivant": None,
                "message": "introuvable. Vérifie le chemin (le dossier du projet s'appelle founder/)"}
    return {"fichier": chemin, "verdict": "absent", "suivant": "/founder-grill", "raison": "premier passage",
            "message": ("pas encore de projet. Normal au premier passage : /founder-grill pose les "
                        "questions et crée founder/projet.md après ton « oui »")}


def prochain(fichiers, perimes):
    """Le Skill à lancer ensuite, et pourquoi."""
    projet = fichiers.get("projet.md")
    if not projet or projet["verdict"] == "vide":
        return "/founder-grill", "pas encore de projet.md rempli"
    if perimes:
        p = perimes[0]
        return p["skill"], f"{p['fichier']} est plus ancien que {p['depend_de']}"
    declare = projet.get("suivant_declare")
    if declare:
        f = next((n for n, s, _ in PARCOURS if s == declare), None)
        if f and f not in fichiers:
            return declare, "choisi par le diagnostic de projet.md"
    for nom, skill, _ in PARCOURS[1:]:
        if nom not in fichiers:
            return skill, f"{nom} n'existe pas encore"
    return "/founder-grill", "dossier complet : relancer le grill sur les questions ouvertes"


def _jj(iso):
    return dt.date.fromisoformat(iso).strftime("%d/%m/%Y") if iso else "sans date"


def afficher_fichier(nom, r, retrait="  ", maximum=15):
    lignes = [f"{nom} : {r['verdict'].upper()}"]
    if r["verdict"] == "vide":
        lignes.append(f"{retrait}modèle pas encore rempli ({r['lignes']} lignes, {r['trous']} trous) : lance /founder-grill")
        return lignes
    lignes.append(f"{retrait}mis à jour le {_jj(r['mis_a_jour'])} · {r['utilisables']} faits utilisables "
                  f"(LIVE, datés, sourcés) sur {r['lignes']} lignes")
    lignes.append(f"{retrait}{r['a_revoir']} à revoir · {r['retirees']} retirés · {r['vides']} vides · "
                  f"{r['trous']} trous {{{{à compléter}}}} · {r['questions_ouvertes']} questions ouvertes")
    for p in r["problemes"]:
        lignes.append(f"{retrait}! {p}")
    for l in r["details"][:maximum]:
        lignes.append(f"{retrait}- {l['section']} › {l['fait']} : {', '.join(l['defauts'])}")
    if len(r["details"]) > maximum:
        lignes.append(f"{retrait}- … et {len(r['details']) - maximum} autres (détail : etat.py {nom})")
    return lignes


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0],
                                 formatter_class=argparse.RawDescriptionHelpFormatter, epilog=__doc__)
    ap.add_argument("chemins", nargs="+", help="le dossier founder/ ou des fichiers .md")
    ap.add_argument("--aujourdhui", help="date de référence AAAA-MM-JJ (par défaut : aujourd'hui)")
    ap.add_argument("--jours", type=int, default=90, help="âge maximal d'un fait LIVE (90 par défaut)")
    ap.add_argument("--json", action="store_true", help="sortie JSON")
    a = ap.parse_args(argv)
    try:
        aujourdhui = dt.date.fromisoformat(a.aujourdhui) if a.aujourdhui else dt.date.today()
    except ValueError:
        print("--aujourdhui attend une date AAAA-MM-JJ", file=sys.stderr)
        return 1

    sorties, code = [], 0
    for chemin in a.chemins:
        p = Path(chemin).expanduser()
        if p.is_dir():
            r, c = etat_dossier(p, aujourdhui, a.jours)
            sorties.append(r)
            code = max(code, c)
        elif p.exists():
            r = analyser(p.read_text(encoding="utf-8"), aujourdhui, a.jours)
            r["verdict"], c = verdict(r)
            r["fichier"] = chemin
            sorties.append(r)
            code = max(code, c)
        else:
            sorties.append(absent(chemin))
            code = max(code, 3)

    if a.json:
        print(json.dumps(sorties, ensure_ascii=False, indent=2))
        return code
    for r in sorties:
        if "dossier" in r:
            print(f"{r['dossier']} : {r['verdict'].upper()}")
            for nom, _, _ in PARCOURS:
                if nom in r["fichiers"]:
                    print("\n".join("  " + l for l in afficher_fichier(nom, r["fichiers"][nom], "    ", 5)))
                else:
                    print(f"  {nom} : absent ({SKILL_DE[nom]})")
            for p in r["perimes"]:
                print(f"  ! {p['fichier']} ({_jj(p['date'])}) est plus ancien que {p['depend_de']} "
                      f"({_jj(p['date_dep'])}) : à refaire avec {p['skill']}")
            print(f"Suivant : {r['suivant']} ({r['raison']})")
        elif r["verdict"] == "absent":
            print(f"{r['fichier']} : {r['message']}")
            if r["suivant"]:
                print(f"Suivant : {r['suivant']} ({r['raison']})")
        else:
            print("\n".join(afficher_fichier(r["fichier"], r)))
    return code


if __name__ == "__main__":
    sys.exit(main())

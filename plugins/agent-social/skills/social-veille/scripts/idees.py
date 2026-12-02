#!/usr/bin/env python3
"""idees.py : la file d'idées de posts, d'une semaine à l'autre.

Une idée naît d'un sujet de veille (ou d'une demande), avec son angle, sa
plateforme, son format et ses preuves datées. Elle avance par statuts :

  proposee → retenue → ecrite → programmee → publiee
        ↘ abandonnee (toujours avec une raison)

Le script garde l'historique de chaque idée, compte combien de fois un même
sujet revient (« déjà vu »), et refuse un doublon sauf `--forcer`. Il n'écrit
que lorsqu'on l'appelle avec une commande d'écriture : l'IA ne l'appelle
qu'après le « oui » de l'utilisateur (ou en mode autonome, pour les seules
idées « proposee », comme le dit le SKILL.md).

Commandes :
  ajouter   idees.json --titre … --angle … --pilier … --plateforme linkedin|x|les-deux --format … --preuve URL [--preuve URL …]
  statut    idees.json ID retenue|ecrite|programmee|publiee|abandonnee [--raison …] [--lien URL] [--date AAAA-MM-JJ]
  lister    idees.json [--statut …] [--md]
  deja-vu   idees.json "titre"
  purger    idees.json --jours 180 [--confirmer]      (sans --confirmer : montre seulement)

Sans dépendance (Python 3.9+). Écriture atomique ; un fichier illisible n'est
jamais écrasé.
"""

import argparse
import datetime as dt
import json
import os
import re
import sys
import tempfile
from pathlib import Path

ICI = Path(__file__).resolve().parent
for c in (ICI.parent / "commun", ICI.parents[2] / "commun"):
    if (c / "texte_fr.py").exists():
        sys.path.insert(0, str(c))
        break
import texte_fr  # noqa: E402

STATUTS = ["proposee", "retenue", "ecrite", "programmee", "publiee", "abandonnee"]
LIBELLES = {"proposee": "proposée", "retenue": "retenue", "ecrite": "écrite", "programmee": "programmée",
            "publiee": "publiée", "abandonnee": "abandonnée"}
# Transitions permises (on peut toujours abandonner, ou revenir à « retenue » pour réécrire).
SUIVANTS = {
    "proposee": {"retenue", "abandonnee"},
    "retenue": {"ecrite", "abandonnee", "proposee"},
    "ecrite": {"programmee", "retenue", "abandonnee", "publiee"},
    "programmee": {"publiee", "ecrite", "abandonnee"},
    "publiee": set(),
    "abandonnee": {"proposee"},
}
PLATEFORMES = {"linkedin", "x", "les-deux"}
SEUIL_DEJA_VU = 0.6
VERSION = 1


def aujourd_hui():
    return dt.date.today().isoformat()


def charger(chemin):
    p = Path(chemin)
    if not p.exists():
        return {"version": VERSION, "idees": []}
    try:
        d = json.loads(p.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        raise SystemExit(f"{chemin} illisible (ligne {e.lineno}, {e.msg}) : rien n'est écrit. Corrige ou restaure la copie {chemin}.bak.")
    if not isinstance(d, dict) or not isinstance(d.get("idees"), list):
        raise SystemExit(f"{chemin} n'est pas une file d'idées (clé « idees » absente) : rien n'est écrit.")
    return d


def enregistrer(chemin, d):
    p = Path(chemin)
    if p.exists():
        p.with_suffix(p.suffix + ".bak").write_text(p.read_text(encoding="utf-8"), encoding="utf-8")
    fd, tmp = tempfile.mkstemp(dir=str(p.parent or Path(".")), prefix=".idees-", suffix=".json")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write("\n")
    os.replace(tmp, p)


def nouvel_id(d):
    n = max((int(i["id"][1:]) for i in d["idees"] if re.fullmatch(r"I\d+", i.get("id", ""))), default=0)
    return f"I{n + 1:03d}"


def trouver(d, ident):
    for i in d["idees"]:
        if i["id"].lower() == ident.lower():
            return i
    raise SystemExit(f"Idée {ident} introuvable (`lister` pour voir les identifiants).")


def proches(d, titre, preuves=()):
    """Idées proches d'un titre (ou qui partagent une preuve), de la plus proche à la moins proche."""
    urls = {u.rstrip("/").lower() for u in preuves}
    out = []
    for i in d["idees"]:
        commun = urls & {p["url"].rstrip("/").lower() for p in i.get("preuves", [])}
        sim = 1.0 if commun else texte_fr.similarite(titre, i.get("titre", ""))
        if sim >= SEUIL_DEJA_VU:
            out.append((round(sim, 2), i))
    return sorted(out, key=lambda x: -x[0])


def cmd_ajouter(a):
    if a.plateforme not in PLATEFORMES:
        raise SystemExit(f"--plateforme : {', '.join(sorted(PLATEFORMES))}")
    if not a.preuve and not a.sans_preuve:
        raise SystemExit("Une idée de veille a au moins une preuve (--preuve URL). Idée personnelle sans source : --sans-preuve.")
    for u in a.preuve:
        if not re.match(r"https?://", u):
            raise SystemExit(f"--preuve « {u} » : adresse http(s) attendue")
    d = charger(a.fichier)
    deja = proches(d, a.titre, a.preuve)
    if deja and not a.forcer:
        sim, i = deja[0]
        i["vu"] = i.get("vu", 1) + 1
        i.setdefault("historique", []).append({"date": aujourd_hui(), "statut": i["statut"], "note": f"revue en veille ({sim})"})
        enregistrer(a.fichier, d)
        print(f"Déjà dans la file : {i['id']} « {i['titre']} » ({LIBELLES[i['statut']]}, vue {i['vu']} fois). "
              "Rien d'ajouté ; --forcer pour créer une idée distincte.")
        return 0
    idee = {
        "id": nouvel_id(d),
        "cree_le": aujourd_hui(),
        "maj_le": aujourd_hui(),
        "titre": a.titre.strip(),
        "angle": a.angle.strip(),
        "pilier": a.pilier.strip(),
        "plateforme": a.plateforme,
        "format": a.format.strip(),
        "preuves": [{"url": u, "vue_le": aujourd_hui()} for u in a.preuve],
        "statut": "proposee",
        "vu": 1,
        "historique": [{"date": aujourd_hui(), "statut": "proposee", "note": a.note or ""}],
    }
    d["idees"].append(idee)
    enregistrer(a.fichier, d)
    print(f"{idee['id']} ajoutée : « {idee['titre']} » ({idee['plateforme']}, {idee['format']}).")
    return 0


def cmd_statut(a):
    nouveau = a.statut
    if nouveau not in STATUTS:
        raise SystemExit(f"Statut inconnu « {nouveau} » : {', '.join(STATUTS)}")
    d = charger(a.fichier)
    i = trouver(d, a.id)
    if nouveau == i["statut"]:
        print(f"{i['id']} est déjà {LIBELLES[nouveau]}.")
        return 0
    if nouveau not in SUIVANTS[i["statut"]]:
        permis = ", ".join(sorted(SUIVANTS[i["statut"]])) or "aucun (statut final)"
        raise SystemExit(f"{i['id']} : {LIBELLES[i['statut']]} → {LIBELLES[nouveau]} impossible. Permis : {permis}.")
    if nouveau == "abandonnee" and not a.raison:
        raise SystemExit("Abandonner demande une raison (--raison « … ») : elle évite de reproposer l'idée.")
    if nouveau == "publiee":
        i["publie_le"] = a.date or aujourd_hui()
        if a.lien:
            i["lien_publie"] = a.lien
    if a.raison:
        i["raison"] = a.raison
    i["statut"] = nouveau
    i["maj_le"] = aujourd_hui()
    i.setdefault("historique", []).append({"date": aujourd_hui(), "statut": nouveau, "note": a.raison or a.lien or ""})
    enregistrer(a.fichier, d)
    print(f"{i['id']} : {LIBELLES[nouveau]}.")
    return 0


def cmd_lister(a):
    d = charger(a.fichier)
    idees = [i for i in d["idees"] if not a.statut or i["statut"] == a.statut]
    if not idees:
        print("File vide." if not a.statut else f"Aucune idée {LIBELLES.get(a.statut, a.statut)}.")
        return 0
    if a.md:
        print("| Id | Idée | Plateforme | Format | Pilier | Statut | Vue | Preuve |")
        print("|---|---|---|---|---|---|---|---|")
        for i in idees:
            preuve = i["preuves"][0]["url"] if i.get("preuves") else "aucune"
            titre = i["titre"].replace("|", "/")
            print(f"| {i['id']} | {titre} | {i['plateforme']} | {i['format']} | {i['pilier']} | {LIBELLES[i['statut']]} | {i.get('vu', 1)} | {preuve} |")
    else:
        for i in idees:
            print(f"{i['id']}  {LIBELLES[i['statut']]:<11} {i['plateforme']:<9} {i['titre']}")
    return 0


def cmd_deja_vu(a):
    d = charger(a.fichier)
    res = proches(d, a.titre)
    if not res:
        print("Rien de proche dans la file.")
        return 0
    for sim, i in res:
        print(f"{sim:.2f}  {i['id']}  {LIBELLES[i['statut']]:<11} vue {i.get('vu', 1)} fois  {i['titre']}")
    return 0


def cmd_purger(a):
    d = charger(a.fichier)
    limite = (dt.date.today() - dt.timedelta(days=a.jours)).isoformat()
    vieilles = [i for i in d["idees"] if i["statut"] in ("publiee", "abandonnee") and i.get("maj_le", "9999") < limite]
    if not vieilles:
        print(f"Aucune idée publiée ou abandonnée depuis plus de {a.jours} jours.")
        return 0
    for i in vieilles:
        print(f"{'retirée' if a.confirmer else 'à retirer'} : {i['id']} « {i['titre']} » ({LIBELLES[i['statut']]} le {i['maj_le']})")
    if a.confirmer:
        ids = {i["id"] for i in vieilles}
        d["idees"] = [i for i in d["idees"] if i["id"] not in ids]
        enregistrer(a.fichier, d)
        print(f"{len(vieilles)} idée(s) retirée(s).")
    else:
        print("Rien n'est retiré sans --confirmer.")
    return 0


def main(argv=None):
    p = argparse.ArgumentParser(description="File d'idées de posts : ajouter, faire avancer, lister, repérer le déjà vu, purger.")
    sp = p.add_subparsers(dest="cmd", required=True)

    s = sp.add_parser("ajouter", help="ajoute une idée (refuse un doublon sauf --forcer)")
    s.add_argument("fichier")
    s.add_argument("--titre", required=True)
    s.add_argument("--angle", required=True, help="ce que le post dit, en une phrase")
    s.add_argument("--pilier", required=True)
    s.add_argument("--plateforme", required=True, help="linkedin, x ou les-deux")
    s.add_argument("--format", required=True, help="post, carrousel, fil, tweet…")
    s.add_argument("--preuve", action="append", default=[], help="adresse de la source, répétable")
    s.add_argument("--sans-preuve", action="store_true", help="idée personnelle, sans source externe")
    s.add_argument("--note", default="")
    s.add_argument("--forcer", action="store_true")
    s.set_defaults(f=cmd_ajouter)

    s = sp.add_parser("statut", help="fait avancer une idée")
    s.add_argument("fichier")
    s.add_argument("id")
    s.add_argument("statut", help=", ".join(STATUTS))
    s.add_argument("--raison")
    s.add_argument("--lien", help="adresse du post publié")
    s.add_argument("--date", help="date de publication, AAAA-MM-JJ")
    s.set_defaults(f=cmd_statut)

    s = sp.add_parser("lister", help="affiche la file")
    s.add_argument("fichier")
    s.add_argument("--statut")
    s.add_argument("--md", action="store_true", help="tableau Markdown")
    s.set_defaults(f=cmd_lister)

    s = sp.add_parser("deja-vu", help="idées proches d'un titre")
    s.add_argument("fichier")
    s.add_argument("titre")
    s.set_defaults(f=cmd_deja_vu)

    s = sp.add_parser("purger", help="retire les idées publiées ou abandonnées anciennes (RGPD : conservation limitée)")
    s.add_argument("fichier")
    s.add_argument("--jours", type=int, default=180)
    s.add_argument("--confirmer", action="store_true")
    s.set_defaults(f=cmd_purger)

    a = p.parse_args(argv)
    return a.f(a)


if __name__ == "__main__":
    sys.exit(main())

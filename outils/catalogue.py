#!/usr/bin/env python3
"""Catalogue du dépôt : tous les Skills et tous les agents, en un fichier (Python 3, sans dépendance).

  python3 outils/catalogue.py              écrit CATALOGUE.md à la racine
  python3 outils/catalogue.py --verifier   code 1 si CATALOGUE.md n'est plus à jour

Ce qu'il lit, sans rien inventer :
  - chaque pack de plugins/ qui a un .claude-plugin/plugin.json : son nom
    (docs/media/visuels.json, sinon le premier titre du README), sa version,
    sa présence dans le marketplace ;
  - chaque Skill (plugins/<pack>/skills/<nom>/SKILL.md) : son nom et la
    première phrase de sa description ;
  - chaque agent (agents/<agent>/<version>/README.md) : son titre et la
    première phrase de son README.

Les dossiers sans manifeste (restes de branches, caches) sont ignorés.
"""
import argparse
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / "CATALOGUE.md"
LONGUEUR = 170


def premiere_phrase(texte, longueur=LONGUEUR):
    """Le début utile d'une description : la première phrase, coupée proprement."""
    t = " ".join(texte.split())
    m = re.search(r"(?<=[a-zà-ÿ0-9)»])\. ", t)
    if m:
        t = t[: m.start()]
    i = t.find(" : ")
    if 25 <= i <= longueur:
        t = t[:i]
    if len(t) > longueur:
        coupe = t[:longueur]
        j = coupe.rfind(", ")
        t = (coupe[:j] if j > 60 else coupe[: coupe.rfind(" ")]) + "…"
    return t.rstrip(" .,;:")


def frontmatter(skill_md):
    """(name, description) du frontmatter d'un SKILL.md."""
    t = skill_md.read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n", t, re.S)
    if not m:
        return skill_md.parent.name, ""
    fm = m.group(1)
    nom = re.search(r"^name:\s*(.+)$", fm, re.M)
    desc = re.search(r"^description:\s*(?:>-?|\|)?\s*\n?(.*?)(?=\n[a-z_-]+:|\Z)", fm, re.S | re.M)
    return (nom.group(1).strip() if nom else skill_md.parent.name,
            " ".join(desc.group(1).split()) if desc else "")


def titre_readme(readme):
    """Premier titre « # … » d'un README, sans la mention « , par Join Médicis »."""
    if not readme.exists():
        return None
    m = re.search(r"^# (.+)$", readme.read_text(encoding="utf-8"), re.M)
    return re.sub(r",\s*par Join Médicis$", "", m.group(1).strip()) if m else None


def premier_paragraphe(readme):
    """Premier paragraphe de texte après le titre (ni citation, ni image, ni tableau)."""
    lignes, para = readme.read_text(encoding="utf-8").splitlines(), []
    vu_titre = False
    for l in lignes:
        if l.startswith("# "):
            vu_titre = True
            continue
        if not vu_titre:
            continue
        s = l.strip()
        if not s:
            if para:
                break
            continue
        if s.startswith((">", "<", "|", "!", "#", "```", "[!")):
            if para:
                break
            continue
        para.append(s)
    return " ".join(para)


def packs():
    marketplace = json.loads((RACINE / ".claude-plugin" / "marketplace.json").read_text(encoding="utf-8"))
    publies = {p["name"] for p in marketplace["plugins"]}
    res = []
    for d in sorted((RACINE / "plugins").iterdir()):
        manifeste = d / ".claude-plugin" / "plugin.json"
        if not manifeste.exists():
            continue
        m = json.loads(manifeste.read_text(encoding="utf-8"))
        visuels = d / "docs" / "media" / "visuels.json"
        nom = None
        if visuels.exists():
            nom = json.loads(visuels.read_text(encoding="utf-8")).get("pack")
        nom = nom or titre_readme(d / "README.md") or d.name
        skills = []
        for sk in sorted((d / "skills").glob("*/SKILL.md")):
            n, desc = frontmatter(sk)
            skills.append({"nom": n, "resume": premiere_phrase(desc), "dossier": sk.parent.relative_to(RACINE).as_posix()})
        res.append({"dossier": d.relative_to(RACINE).as_posix(), "nom": nom, "version": m.get("version", "?"),
                    "marketplace": m["name"] in publies, "description": premiere_phrase(m.get("description", ""), 220),
                    "skills": skills})
    return res


def agents():
    res = []
    base = RACINE / "agents"
    if not base.exists():
        return res
    for readme in sorted(base.glob("*/*/README.md")):
        res.append({"titre": titre_readme(readme) or readme.parent.name,
                    "resume": premiere_phrase(premier_paragraphe(readme)),
                    "dossier": readme.parent.relative_to(RACINE).as_posix()})
    return res


def rendre():
    ps, ags = packs(), agents()
    n_skills = sum(len(p["skills"]) for p in ps)
    l = ["# Catalogue Join Médicis", "",
         "Tous les Skills et tous les agents IA du dépôt, en un coup d'œil. Ce fichier est",
         "écrit par `outils/catalogue.py` : ne le modifie pas à la main, relance le script.", "",
         f"**{len(ps)} packs · {n_skills} Skills · {len(ags)} agents**", "",
         "- [Les packs de Skills](#les-packs-de-skills)",
         "- [Les agents IA](#les-agents-ia)",
         "- [Signaler une erreur ou proposer une correction](CONTRIBUTING.md)", "",
         "## Les packs de Skills", ""]
    for p in ps:
        statut = "dans le marketplace `join-medicis`" if p["marketplace"] else "en construction, hors marketplace"
        l += [f"### [{p['nom']}]({p['dossier']}/) · v{p['version']}", "",
              f"{p['description']}.", "",
              f"{len(p['skills'])} Skill{'s' if len(p['skills']) > 1 else ''} · {statut}", "",
              "| Skill | Ce qu'il fait |", "|---|---|"]
        for s in p["skills"]:
            l.append(f"| [`/{s['nom']}`]({s['dossier']}/SKILL.md) | {s['resume']} |")
        l.append("")
    l += ["## Les agents IA", "",
          "Rangés dans [`agents/`](agents/), un dossier par agent et un sous-dossier par plateforme.", "",
          "| Agent | Ce qu'il fait | Dossier |", "|---|---|---|"]
    for a in ags:
        l.append(f"| **{a['titre']}** | {a['resume']} | [`{a['dossier']}/`]({a['dossier']}/) |")
    l.append("")
    return "\n".join(l)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--verifier", action="store_true", help="code 1 si CATALOGUE.md n'est plus à jour")
    a = ap.parse_args(argv)
    texte = rendre()
    if a.verifier:
        actuel = SORTIE.read_text(encoding="utf-8") if SORTIE.exists() else ""
        if actuel != texte:
            print("CATALOGUE.md n'est plus à jour : lance python3 outils/catalogue.py")
            return 1
        print("CATALOGUE.md à jour.")
        return 0
    SORTIE.write_text(texte, encoding="utf-8")
    print(f"CATALOGUE.md écrit : {texte.splitlines()[5]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

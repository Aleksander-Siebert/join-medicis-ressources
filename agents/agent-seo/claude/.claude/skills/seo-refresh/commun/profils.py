#!/usr/bin/env python3
"""profils.py : les réglages des contrôles propres à un site.

Un fichier de site (`sites/<domaine>.md`, ou `site-context.md`) garde ses
règles rédigées pour le Skill, et un bloc lisible par les scripts :

    ```reglages
    domaine : assurly.example
    marques : Assurly
    pourcentage : insecable
    liens_internes : 5-9
    domaines_liens : assurly.example | blog.assurly.example
    liens_externes : non
    ```

Les valeurs multiples sont séparées par « | ». Clés reconnues : voir
REGLAGES ci-dessous. Une clé absente garde la valeur par défaut du pack.

Où le Skill cherche un fichier de site, dans l'ordre :
  1. le chemin donné (`--site chemin.md`) ;
  2. `sites/<domaine>.md` à la racine du pack (ZIP claude.ai, plugin) ;
  3. `~/.claude/seo/sites/<domaine>.md` (fichiers privés, Claude Code).

Module importé ; en ligne de commande, il affiche les réglages lus :
  python3 profils.py --site joinmedicis.com
"""

import argparse
import json
import re
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent

# clé : (type, valeur par défaut, explication)
REGLAGES = {
    "domaine": ("texte", "", "domaine du site (sans https://)"),
    "profil": ("texte", "article", "article, glossaire ou encyclopedique"),
    "marques": ("liste", [], "marques du site : « à Marque », jamais « chez Marque »"),
    "pourcentage": ("texte", "insecable", "insecable (« 11 % »), colle (« 15% ») ou libre"),
    "etc_suspension": ("texte", "non", "oui : « etc... » est la règle du site, jamais corrigé"),
    "modaux": ("texte", "interdits", "interdits ou autorises"),
    "longueur": ("intervalle", (800, 1500), "nombre de mots du corps, la cible précise vient du brief"),
    "liens_internes": ("intervalle", (5, 9), "nombre de liens internes d'un article"),
    "domaines_liens": ("liste", [], "seuls domaines autorisés dans les liens (vide : tous)"),
    "liens_externes": ("texte", "oui", "non : aucun lien vers un autre domaine que domaines_liens"),
    "resume": ("texte", "oui", "résumé « > » de 3 lignes après l'introduction"),
    "encadre_essentiel": ("texte", "", "titre de l'encadré qui remplace le résumé, ex. « L'essentiel en 5 points »"),
    "cta_bouton": ("texte", "", "texte du bouton qui suit la question de fin, ex. « Obtenir mon devis »"),
    "etapes": ("texte", "non", "oui : structure en étapes ou en checklist autorisée"),
    "interdits": ("liste", [], "formulations interdites"),
    "entreprises_interdites": ("liste", [], "entreprises privées à ne jamais citer"),
    "prix_marque": ("texte", "autorise", "interdit : aucun prix de la marque"),
    "anglicismes": ("texte", "oui", "non : ne pas signaler plan, network, premium, deductible"),
    "h1_attendu": ("texte", "oui", "non : le gabarit porte le H1 (glossaire, catégorie)"),
}


# Profils de page : réglages appliqués par --profil (après le fichier de site).
PROFILS = {
    "article": {},
    # Page de glossaire : le gabarit porte le H1, ni résumé ni CTA, gras des termes permis.
    "glossaire": {"profil": "glossaire", "resume": "non", "h1_attendu": "non", "liens_internes": (1, 9),
                  "encadre_essentiel": "", "cta_bouton": ""},
    # Texte encyclopédique : comme le glossaire, sans « je » ni « vous » attendus.
    "encyclopedique": {"profil": "encyclopedique", "resume": "non", "liens_internes": (1, 9),
                       "encadre_essentiel": "", "cta_bouton": ""},
}


def defauts():
    return {k: v[1] for k, v in REGLAGES.items()}


def appliquer_profil(reglages, profil):
    r = dict(reglages)
    r.update(PROFILS.get(profil, {}))
    return r


def _valeur(cle, brut):
    typ = REGLAGES[cle][0]
    brut = brut.strip().strip("`")
    if typ == "liste":
        return [x.strip().strip("«»\" ") for x in brut.split("|") if x.strip().strip("«»\" ")]
    if typ == "intervalle":
        m = re.fullmatch(r"\s*(\d+)\s*[-–à]\s*(\d+)\s*", brut)
        return (int(m.group(1)), int(m.group(2))) if m else REGLAGES[cle][1]
    return brut.strip("«»\" ")


def lire_reglages(texte):
    """Réglages d'un fichier de site : bloc ```reglages, ou section « Réglages des contrôles »."""
    r = defauts()
    m = re.search(r"```reglages\s*\n(.*?)```", texte, re.S)
    if m:
        bloc = m.group(1)
    else:
        m = re.search(r"^#+\s*R[ée]glages des contr[ôo]les\s*$(.*?)(?=^#+\s|\Z)", texte, re.S | re.M)
        bloc = m.group(1) if m else ""
    for ligne in bloc.splitlines():
        mm = re.match(r"^\s*[-*]?\s*([a-z_]+)\s*:\s*(.*)$", ligne)
        if mm and mm.group(1) in REGLAGES and mm.group(2).strip():
            r[mm.group(1)] = _valeur(mm.group(1), mm.group(2))
    return r


def dossiers_sites():
    out = []
    for d in (ICI.parent / "sites", ICI.parents[1] / "sites", ICI.parents[2] / "sites" if len(ICI.parents) > 2 else None,
              Path.home() / ".claude" / "seo" / "sites"):
        if d and d.is_dir() and d not in out:
            out.append(d)
    return out


def normaliser_domaine(x):
    x = re.sub(r"^https?://", "", x.strip().lower())
    return x.split("/")[0].removeprefix("www.")


def trouver_site(site):
    """Chemin du fichier de site : chemin existant, ou <domaine>.md dans un dossier sites/."""
    if not site:
        return None
    p = Path(site).expanduser()
    if p.is_file():
        return p
    dom = normaliser_domaine(site)
    for d in dossiers_sites():
        f = d / f"{dom}.md"
        if f.is_file():
            return f
    return None


def charger(site=None):
    """Réglages d'un site (domaine ou chemin). Sans fichier trouvé : réglages par défaut."""
    f = trouver_site(site)
    if not f:
        r = defauts()
        if site and not site.lower().endswith(".md"):
            r["domaine"] = normaliser_domaine(site)
        return r, None
    r = lire_reglages(f.read_text(encoding="utf-8"))
    if not r["domaine"] and not f.name.startswith("site-context"):
        r["domaine"] = f.stem
    return r, f


def main():
    p = argparse.ArgumentParser(description="Affiche les réglages des contrôles d'un site.")
    p.add_argument("--site", help="domaine (joinmedicis.com) ou chemin d'un fichier de site")
    a = p.parse_args()
    r, f = charger(a.site)
    print(json.dumps({"fichier": str(f) if f else None, "reglages": r}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

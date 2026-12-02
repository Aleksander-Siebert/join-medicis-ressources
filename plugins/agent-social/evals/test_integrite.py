#!/usr/bin/env python3
"""Tests d'intégrité du pack Agent social : python3 evals/test_integrite.py

Vérifie ce qu'aucun test de script ne voit : frontmatter et description
(1 024 caractères au plus, « Pas pour »), taille du SKILL.md, fichiers
cités qui existent, références toutes citées, typographie, `--help` et
bibliothèque standard seulement, socle commun synchronisé, modèle de
configuration à compléter, exemples fictifs seulement, cas d'éval,
manifeste valide.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

PACK = Path(__file__).resolve().parents[1]
SKILLS = sorted(d for d in (PACK / "skills").iterdir() if (d / "SKILL.md").exists())
resultats = []


def test(nom):
    def deco(f):
        try:
            f()
            resultats.append((nom, None))
        except AssertionError as e:
            resultats.append((nom, str(e) or "échec"))
        return f
    return deco


def textes_md():
    fichiers = [f for s in SKILLS for f in s.rglob("*.md") if "commun" not in f.parts]
    fichiers += list((PACK / "commun").glob("*.md")) + [PACK / "README.md", PACK / "CREDITS.md"]
    return [f for f in fichiers if f.exists()]


@test("nom = dossier, description de 1 024 caractères au plus, avec « Pas pour », sans tiret")
def _():
    for s in SKILLS:
        t = (s / "SKILL.md").read_text(encoding="utf-8")
        m = re.match(r"---\nname: (.+)\ndescription: >-\n(.*?)\n---\n", t, re.S)
        assert m, f"{s.name} : frontmatter illisible"
        nom, d = m.group(1).strip(), " ".join(m.group(2).split())
        assert nom == s.name, nom
        assert len(d) <= 1024, f"{s.name} : {len(d)} caractères"
        assert "Pas pour" in d, s.name
        assert "—" not in d and "–" not in d, s.name


@test("SKILL.md de 250 lignes au plus")
def _():
    for s in SKILLS:
        n = len((s / "SKILL.md").read_text(encoding="utf-8").splitlines())
        assert n <= 250, f"{s.name} : {n} lignes"


@test("fichiers cités dans SKILL.md et références : ils existent")
def _():
    manquants = []
    for s in SKILLS:
        textes = [(s / "SKILL.md").read_text(encoding="utf-8")]
        textes += [f.read_text(encoding="utf-8") for f in (s / "references").glob("*.md")]
        for t in textes:
            for chemin in set(re.findall(r"`((?:scripts|references|modeles|exemples|commun)/[\w./-]+\.\w+)", t)):
                if not (s / chemin).exists():
                    manquants.append(f"{s.name}/{chemin}")
    assert not manquants, ", ".join(sorted(set(manquants)))


@test("chaque référence est citée par son SKILL.md")
def _():
    for s in SKILLS:
        t = (s / "SKILL.md").read_text(encoding="utf-8")
        absentes = [f.name for f in (s / "references").glob("*.md") if f"references/{f.name}" not in t]
        assert not absentes, f"{s.name} : {absentes}"


@test("typographie : pas de tiret cadratin, pourcentage collé, guillemets français")
def _():
    fautes = []
    for f in textes_md():
        texte = re.sub(r"```.*?```", "", f.read_text(encoding="utf-8"), flags=re.S)
        for n, ligne in enumerate(texte.replace("(—)", "").splitlines(), 1):
            if "—" in ligne or re.search(r"\s–\s", ligne):
                fautes.append(f"{f.relative_to(PACK)}:{n} tiret")
            if re.search(r"\d[   ]%", ligne):
                fautes.append(f"{f.relative_to(PACK)}:{n} espace avant %")
            if re.search(r'(?<![=\w`(\[])"[A-Za-zÀ-ÿ][^"`|]{2,60}"(?![:\w])', ligne):
                fautes.append(f"{f.relative_to(PACK)}:{n} guillemets droits")
    assert not fautes, ", ".join(fautes[:10])


@test("chaque script répond à --help (code 0), a une docstring, n'importe que la bibliothèque standard")
def _():
    for s in SKILLS:
        scripts = sorted((s / "scripts").glob("*.py"))
        assert scripts, s.name
        locaux = {p.stem for p in scripts} | {"texte_fr"}
        for p in scripts:
            src = p.read_text(encoding="utf-8")
            assert '"""' in src[:300], f"{p.name} : docstring absente"
            for mod in re.findall(r"^(?:import|from) (\w+)", src, re.M):
                assert mod in sys.stdlib_module_names or mod in locaux, f"{p.name} importe {mod}"
            r = subprocess.run([sys.executable, "-I", str(p), "--help"], capture_output=True, text=True)
            assert r.returncode == 0, f"{p.name} --help : code {r.returncode} {r.stderr[-300:]}"


@test("socle commun : copies identiques dans chaque Skill")
def _():
    r = subprocess.run([sys.executable, str(PACK / "outils" / "propager.py"), "--verifier"], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr


@test("modèle de configuration : JSON valide, à compléter ; exemple rempli valide et du même format")
def _():
    s = PACK / "skills" / "social-veille"
    modele = (s / "modeles" / "veille.json").read_text(encoding="utf-8")
    m = json.loads(modele)
    assert "{{à compléter" in modele
    assert all(src["url"].startswith("https://") for src in m["sources"])
    ex = json.loads((s / "exemples" / "join-medicis" / "veille.json").read_text(encoding="utf-8"))
    assert "{{" not in json.dumps(ex, ensure_ascii=False)
    assert set(ex) - {"_note"} <= set(m) - {"_note"}, "l'exemple a des champs inconnus du modèle"
    json.loads((s / "modeles" / "colles.json").read_text(encoding="utf-8"))


@test("exemples : Join Médicis, données réelles marquées comme telles ; aucune trace de l'ancien exemple fictif dans le pack")
def _():
    s = PACK / "skills" / "social-veille"
    parcours = (s / "exemples" / "join-medicis" / "parcours.md").read_text(encoding="utf-8")
    assert "Exemple réel" in parcours and "{{à compléter}}" in parcours
    ancien = "assur" + "ly"   # écrit en deux morceaux pour que ce fichier ne se trouve pas lui-même
    traces = [str(f.relative_to(PACK)) for f in PACK.rglob("*") if f.is_file() and "__pycache__" not in f.parts
              and f.suffix in {".md", ".py", ".json", ".xml"} and ancien in f.read_text(encoding="utf-8").lower()]
    assert not traces, traces


@test("jeux de test : médias fictifs seulement (domaines .example), marqués comme tels")
def _():
    autorises = {"linkedin.com", "x.com", "reddit.com", "www.linkedin.com", "www.reddit.com",
                 "www.w3.org", "purl.org"}  # espaces de noms XML des flux
    for f in (PACK / "evals" / "fixtures").rglob("*.*"):
        t = f.read_text(encoding="utf-8")
        for hote in re.findall(r"https?://([\w.-]+)", t):
            assert hote.endswith(".example") or hote in autorises, f"{f.relative_to(PACK)} : domaine réel {hote}"
        for u in re.findall(r"https?://(?:www\.)?(?:linkedin\.com|x\.com|reddit\.com)/\S+", t):
            assert "exemple" in u or "fictif" in u, f"{f.relative_to(PACK)} : lien réel {u}"
    for f in (PACK / "evals" / "fixtures" / "flux").glob("*.xml"):
        assert "fictif" in f.read_text(encoding="utf-8"), f.name


@test("cas d'éval : au moins 8, avec des attentes vérifiées par script")
def _():
    cas = json.loads((PACK / "evals" / "evals.json").read_text(encoding="utf-8"))["cas"]
    assert len(cas) >= 8
    assert sum(1 for c in cas for a in c["attentes"] if a.startswith("[auto]")) >= 6


@test("manifeste de plugin valide, version citée dans le README, licence et crédits présents")
def _():
    m = json.loads((PACK / ".claude-plugin" / "plugin.json").read_text(encoding="utf-8"))
    assert m["name"] == PACK.name and m["license"] == "MIT"
    assert f"version-{m['version']}" in (PACK / "README.md").read_text(encoding="utf-8")
    lic = (PACK / "LICENSE").read_text(encoding="utf-8")
    assert "Matt Van Horn" in lic and "Charlie Hills" in lic
    assert "last30days" in (PACK / "CREDITS.md").read_text(encoding="utf-8")


if __name__ == "__main__":
    for nom, err in resultats:
        print(("  ok  " if err is None else "  ✖   ") + nom + ("" if err is None else f"\n        {err}"))
    ok = sum(1 for _, e in resultats if e is None)
    print(f"{ok}/{len(resultats)} tests passés")
    sys.exit(0 if ok == len(resultats) else 1)

"""Tests du Skill founder-grill : python3 -m unittest discover -s evals/founder-grill

Ce que ces tests garantissent : l'exemple montre la vraie sortie d'etat.py,
la sortie du SKILL.md est celle de l'exemple, les dix questions sont
complètes, l'arbre de diagnostic suit l'ordre et renvoie à un Skill, et
l'exemple ne présente jamais l'hypothèse comme un projet annoncé.
"""
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

PACK = Path(__file__).resolve().parents[2]
SKILL = PACK / "skills" / "founder-grill"
REF = SKILL / "references"


def lire(p):
    return p.read_text(encoding="utf-8")


def plat(p):
    """Texte sur une seule ligne : les retours à la ligne du Markdown ne comptent pas."""
    lignes = [re.sub(r"^\s*>\s?", "", l) for l in lire(p).splitlines()]  # citations Markdown
    return " ".join(" ".join(lignes).split())


def bloc_apres(texte, titre):
    """Premier bloc de code qui suit un titre « ## titre »."""
    m = re.search(rf"^## {re.escape(titre)}\n.*?```\n(.*?)```", texte, re.S | re.M)
    assert m, f"bloc introuvable après « {titre} »"
    return m.group(1)


class Exemple(unittest.TestCase):
    def test_la_sortie_d_etat_dans_l_exemple_est_la_vraie(self):
        bloc = bloc_apres(lire(REF / "exemple.md"), "Le contrôle")
        commande, attendu = bloc.split("\n", 1)
        self.assertEqual(commande, "$ python3 commun/etat.py founder/ --aujourdhui 2026-12-02")
        with tempfile.TemporaryDirectory() as tmp:
            dossier = Path(tmp) / "founder"
            dossier.mkdir()
            shutil.copy(PACK / "templates" / "exemple-projet.md", dossier / "projet.md")
            p = subprocess.run([sys.executable, str(SKILL / "commun" / "etat.py"), "founder/", "--aujourdhui", "2026-12-02"],
                               cwd=tmp, capture_output=True, text=True)
        self.assertEqual(p.stdout, attendu)

    def test_la_sortie_du_skill_est_celle_de_l_exemple(self):
        self.assertEqual(bloc_apres(lire(SKILL / "SKILL.md"), "8. La sortie (format fixe)"),
                         bloc_apres(lire(REF / "exemple.md"), "La sortie"))

    def test_quatorze_questions_en_trois_vagues(self):
        t = lire(REF / "exemple.md")
        numeros = [int(n) for n in re.findall(r"❓ \*\*Q(\d+) ·", t)]
        self.assertEqual(numeros, list(range(1, 15)))
        self.assertEqual(len(re.findall(r"^## Vague \d", t, re.M)), 3)
        self.assertIn("3 vagues, 14 questions", lire(PACK / "templates" / "exemple-projet.md"))
        self.assertIn("3 vagues · 14 questions", t)

    def test_chaque_question_a_sa_recommandation(self):
        t = lire(REF / "exemple.md")
        self.assertEqual(t.count("❓ **Q"), t.count("➡️"))

    def test_l_hypothese_est_marquee(self):
        for f in (REF / "exemple.md", PACK / "templates" / "exemple-projet.md"):
            t = plat(f)
            self.assertIn("hypothèse de démonstration", t, f.name)
            self.assertIn("n'a annoncé aucun atelier payant", t, f.name)

    def test_aucun_prix_recommande(self):
        t = lire(REF / "exemple.md")
        self.assertIsNone(re.search(r"\d+\s?(€|euros)", t), "un prix apparaît dans l'exemple")


class Questions(unittest.TestCase):
    def test_dix_questions_completes(self):
        t = lire(REF / "questions.md")
        sections = re.split(r"^## \d+\. ", t, flags=re.M)[1:]
        self.assertEqual(len(sections), 10)
        for s in sections:
            titre = s.splitlines()[0]
            for rubrique in ("**Question** :", "**On attend** :", "**Signaux d'alerte** :"):
                self.assertIn(rubrique, s, f"{titre} : {rubrique} manquant")

    def test_les_trois_stades_et_quatre_profils(self):
        t = lire(REF / "questions.md")
        for stade in ("Idée", "Premiers utilisateurs", "Clients payants réguliers"):
            self.assertIn(f"| {stade}", t)
        for profil in ("Porteur de projet", "Entreprise existante", "Indépendant ou freelance", "Accompagnateur"):
            self.assertIn(f"**{profil}", t)

    def test_le_skill_cite_les_dix_questions(self):
        t = plat(SKILL / "SKILL.md")
        for mot in ("personne précise", "preuve de demande", "statu quo", "plus petit produit payant", "observation",
                    "avenir", "payeur", "dix premiers clients", "moyens", "critère d'arrêt"):
            self.assertIn(mot, t.lower(), mot)


class Diagnostic(unittest.TestCase):
    def test_cinq_causes_dans_l_ordre(self):
        t = lire(REF / "diagnostic.md")
        arbre = t.split("## 2. L'arbre")[1].split("## 3.")[0]
        positions = [arbre.index(f"**{c}") for c in ("MARCHÉ", "MESSAGE", "PRODUIT", "DISTRIBUTION", "PRIX")]
        self.assertEqual(positions, sorted(positions))

    def test_chaque_cause_renvoie_a_un_skill(self):
        t = lire(REF / "diagnostic.md")
        table = t.split("## 3. Où aller ensuite")[1].split("## 4.")[0]
        for cause in ("Marché", "Message", "Produit", "Distribution", "Prix"):
            ligne = next(l for l in table.splitlines() if l.startswith(f"| {cause}"))
            self.assertRegex(ligne, r"/founder-[a-z]+", cause)

    def test_repere_de_praticien_dit_comme_tel(self):
        self.assertIn("repères de praticiens", plat(REF / "diagnostic.md"))
        self.assertIn("repères de praticiens", plat(SKILL / "SKILL.md"))


class Vagues(unittest.TestCase):
    def test_regles_essentielles(self):
        t = plat(REF / "vagues.md")
        for regle in ("Jamais deux questions dont l'une dépend de l'autre", "« oui » accepte la recommandation",
                      "« Je ne sais pas »", "On est d'accord sur tout ça ?", "Sans interlocuteur"):
            self.assertIn(regle, t, regle)

    def test_pas_de_montant_dans_les_recommandations(self):
        self.assertIn("ne contient pas de chiffre que personne n'a donné", plat(REF / "vagues.md"))


if __name__ == "__main__":
    unittest.main()

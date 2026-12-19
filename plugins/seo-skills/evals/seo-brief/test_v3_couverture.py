"""Tests v3 de couverture.py : FAQ qui reprend des requêtes, synonymes fournis."""
import sys
import tempfile
import unittest
from pathlib import Path

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI.parents[1] / "skills" / "seo-brief" / "scripts"))
import couverture  # noqa: E402

PLAN = """# Assurance santé expatrié
## Ce que couvre le contrat à l'étranger
Hospitalisation, consultations, maternité, rapatriement.
## Le prix d'un contrat
Âge, pays, garanties : ce qui fait varier le prix.
## Questions fréquentes
### Le contrat couvre-t-il le rapatriement ?
### Quel prix pour un contrat ?
"""
REQUETES = ["assurance santé expatrié", "assurance santé expatrié rapatriement",
            "assurance santé expatrié prix", "formule santé expatrié maternité"]


class FaqEtSynonymes(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        self.dir = Path(d.name)
        (self.dir / "plan.md").write_text(PLAN, encoding="utf-8")
        self.sections = couverture.lire_plan(str(self.dir / "plan.md"))

    def test_la_faq_ne_cree_ni_recouvrement_ni_section_sans_requete(self):
        r = couverture.couvrir(self.sections, REQUETES)
        self.assertEqual(r["recouvrements"], [])
        self.assertFalse([s for s in r["sections_sans_requete"] if "?" in s or "Questions" in s])
        d = {x["requete"]: x for x in r["detail"]}
        self.assertEqual(d["assurance santé expatrié rapatriement"]["section"], "Ce que couvre le contrat à l'étranger")
        self.assertEqual(d["assurance santé expatrié prix"]["section"], "Le prix d'un contrat")

    def test_synonymes_fournis(self):
        q = "formule santé expatrié maternité"
        sans = {x["requete"]: x for x in couverture.couvrir(self.sections, REQUETES)["detail"]}[q]
        (self.dir / "syn.txt").write_text("# terme = synonymes\ncontrat = formule\n", encoding="utf-8")
        syn = couverture.lire_synonymes(str(self.dir / "syn.txt"))
        avec = {x["requete"]: x for x in couverture.couvrir(self.sections, REQUETES, syn)["detail"]}[q]
        self.assertGreater(avec["score"], sans["score"])
        self.assertEqual(avec["statut"], "couverte")


if __name__ == "__main__":
    unittest.main()

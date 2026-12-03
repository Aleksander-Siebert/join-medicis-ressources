"""Tests du catalogue et de la structure du dépôt : python3 -m unittest outils/test_catalogue.py"""
import importlib.util
import re
import unittest
from pathlib import Path

ICI = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("catalogue", ICI / "catalogue.py")
catalogue = importlib.util.module_from_spec(spec)
spec.loader.exec_module(catalogue)
RACINE = catalogue.RACINE


class PremierePhrase(unittest.TestCase):
    def test_coupe_a_la_premiere_phrase(self):
        self.assertEqual(catalogue.premiere_phrase("Crée la voix. Puis l'applique."), "Crée la voix")

    def test_coupe_aux_deux_points(self):
        t = "Prépare une campagne ChatGPT Ads pour la France : entretien, annonces, contrôle"
        self.assertEqual(catalogue.premiere_phrase(t), "Prépare une campagne ChatGPT Ads pour la France")

    def test_ne_coupe_pas_un_sigle(self):
        self.assertIn("(OpenAI Ads)", catalogue.premiere_phrase("Contrôle le fichier ChatGPT Ads (OpenAI Ads) avant l'import"))

    def test_longueur_bornee_et_points_de_suspension(self):
        t = "mot " * 80
        r = catalogue.premiere_phrase(t)
        self.assertLessEqual(len(r), catalogue.LONGUEUR + 1)
        self.assertTrue(r.endswith("…"))


class Depot(unittest.TestCase):
    def test_catalogue_a_jour(self):
        self.assertEqual(catalogue.main(["--verifier"]), 0, "lance python3 outils/catalogue.py")

    def test_noms_de_skills_uniques(self):
        noms = {}
        for sk in RACINE.glob("plugins/*/skills/*/SKILL.md"):
            nom, _ = catalogue.frontmatter(sk)
            self.assertNotIn(nom, noms, f"{nom} : dans {noms.get(nom)} et {sk.parent}")
            noms[nom] = sk.parent
        self.assertTrue(noms)

    def test_chaque_skill_et_agent_est_au_catalogue(self):
        texte = (RACINE / "CATALOGUE.md").read_text(encoding="utf-8")
        for sk in RACINE.glob("plugins/*/skills/*/SKILL.md"):
            if (sk.parents[2] / ".claude-plugin" / "plugin.json").exists():
                self.assertIn(sk.parent.relative_to(RACINE).as_posix() + "/SKILL.md", texte)
        for readme in RACINE.glob("agents/*/*/README.md"):
            self.assertIn(readme.parent.relative_to(RACINE).as_posix() + "/", texte)

    def test_liens_du_catalogue_et_du_readme(self):
        for nom in ("CATALOGUE.md", "README.md", "agents/README.md"):
            f = RACINE / nom
            texte = re.sub(r"<!--.*?-->", "", f.read_text(encoding="utf-8"), flags=re.S)
            for cible in re.findall(r"\]\((?!https?:|#|mailto:)([^)#]+)", texte) + \
                    re.findall(r'(?:src|href)="(?!https?:|#|mailto:)([^"#]+)"', texte):
                self.assertTrue((f.parent / cible).exists(), f"{nom} : lien cassé {cible}")

    def test_marketplace_pointe_vers_plugins(self):
        import json
        m = json.loads((RACINE / ".claude-plugin" / "marketplace.json").read_text(encoding="utf-8"))
        for p in m["plugins"]:
            self.assertTrue(p["source"].startswith("./plugins/"), p["name"])
            self.assertTrue((RACINE / p["source"] / ".claude-plugin" / "plugin.json").exists(), p["name"])

    def test_pas_d_agent_hors_du_rayon_agents(self):
        self.assertFalse((RACINE / "plugins" / "agent-seo" / "AGENTS.md").exists(), "l'agent SEO vit dans agents/")

    def test_fichiers_de_contribution(self):
        for f in ("LICENSE", "CONTRIBUTING.md", ".github/pull_request_template.md", ".github/ISSUE_TEMPLATE/config.yml"):
            self.assertTrue((RACINE / f).exists(), f)


if __name__ == "__main__":
    unittest.main()

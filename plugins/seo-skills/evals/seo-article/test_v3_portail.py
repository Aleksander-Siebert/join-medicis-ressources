"""Tests v3 du portail (pipeline.py controler) : tour de calibrage, constats listés."""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ICI = Path(__file__).resolve().parent
PACK = ICI.parents[1]
SCRIPT = PACK / "skills" / "seo-article" / "scripts" / "pipeline.py"
SITE = PACK / "evals" / "seo-write" / "site-test.md"
OPTS = ["--site", str(SITE), "--longueur", "800-1500", "--mot-cle", "mutuelle indépendant"]


def lancer(*args):
    return subprocess.run([sys.executable, str(SCRIPT), *map(str, args)], capture_output=True, text=True)


class Calibrage(unittest.TestCase):
    def setUp(self):
        self.dossier = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.dossier)
        self.assertEqual(lancer("init", "mutuelle indépendant", "--dossier", self.dossier).returncode, 0)

    def controler(self, article, *extra):
        p = lancer("controler", article, "--dossier", self.dossier, *OPTS, *extra, "--json")
        return p.returncode, json.loads(p.stdout)

    def test_calibrage_ne_compte_pas(self):
        article = ICI / "article-tour1.md"
        for _ in range(3):
            code, r = self.controler(article, "--calibrage")
            self.assertEqual((r["tour"], r["calibrage"]), (1, True))
            self.assertNotEqual(r["verdict"], "RELECTURE HUMAINE")
        etat = json.loads(next(self.dossier.glob("*.json")).read_text(encoding="utf-8"))
        self.assertEqual(etat["tours"], [])
        code, r = self.controler(article)
        self.assertEqual(r["tour"], 1)

    def test_a_corriger_dit_pourquoi(self):
        code, r = self.controler(PACK / "evals" / "seo-write" / "article-defauts.md", "--calibrage")
        self.assertEqual(code, 2)
        red = next(p for p in r["portes"] if p["porte"] == "Rédaction")
        self.assertEqual(red["etat"], "À CORRIGER")
        texte = " | ".join(red["a_corriger"])
        for attendu in ("[moyenne] l.3 point-virgule", "[haute] l.11", "[moyenne] l.13 anglicisme"):
            self.assertIn(attendu, texte)
        self.assertIn("tour de calibrage (non compté)", lancer("controler", PACK / "evals" / "seo-write" / "article-defauts.md",
                                                                "--dossier", self.dossier, *OPTS, "--calibrage").stdout)


if __name__ == "__main__":
    unittest.main()

"""Tests de commun/etat.py : python3 -m unittest discover -s evals/commun"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

PACK = Path(__file__).resolve().parents[2]
ETAT = PACK / "commun" / "etat.py"
MODELE = PACK / "templates" / "projet.md"
EXEMPLE = PACK / "templates" / "exemple-projet.md"


def lancer(*args):
    p = subprocess.run([sys.executable, str(ETAT), *map(str, args)], capture_output=True, text=True)
    return p.returncode, p.stdout, p.stderr


def fichier_minimal(date, etiquette="LIVE", fait="Une ligne", source="entretien", relecture=None, suivant=None):
    """Un fichier du dossier, rempli, avec un seul fait."""
    lignes = ["# test", "", "## État", "", "- rempli : oui", f"- mis à jour le : {date}"]
    if relecture:
        lignes.append(f"- prochaine relecture : {relecture}")
    lignes += ["", "## 1. Section", "", "| Fait | Valeur | Étiquette | Au | Source |", "|---|---|---|---|---|",
               f"| {fait} | une valeur | {etiquette} | {date} | {source} |"]
    if suivant:
        lignes += ["", "## 12. Diagnostic", "", "| Fait | Valeur | Étiquette | Au | Source |", "|---|---|---|---|---|",
                   f"| Skill suivant | {suivant} | LIVE | {date} | diagnostic |"]
    return "\n".join(lignes) + "\n"


class Modele(unittest.TestCase):
    def test_modele_vide_code_3_sans_detail(self):
        code, out, _ = lancer(MODELE, "--aujourdhui", "2026-12-02")
        self.assertEqual(code, 3)
        self.assertIn("VIDE", out)
        self.assertIn("lance /founder-grill", out)
        self.assertNotIn("sans étiquette", out)

    def test_modele_vide_aucun_fait_utilisable(self):
        code, out, _ = lancer(MODELE, "--aujourdhui", "2026-12-02", "--json")
        r = json.loads(out)[0]
        self.assertEqual(r["utilisables"], 0)
        self.assertFalse(r["rempli"])


class Exemple(unittest.TestCase):
    def test_comptes_de_l_exemple(self):
        code, out, _ = lancer(EXEMPLE, "--aujourdhui", "2026-12-02", "--json")
        r = json.loads(out)[0]
        self.assertEqual(code, 2)
        self.assertEqual((r["utilisables"], r["lignes"], r["a_revoir"], r["trous"], r["questions_ouvertes"]),
                         (16, 36, 20, 8, 4))
        self.assertEqual(r["suivant_declare"], "/founder-clients")

    def test_aucune_ligne_sans_etiquette_date_ou_source(self):
        _, out, _ = lancer(EXEMPLE, "--aujourdhui", "2026-12-02", "--json")
        for d in json.loads(out)[0]["details"]:
            for defaut in ("sans étiquette", "sans date", "sans source"):
                self.assertNotIn(defaut, d["defauts"], d["fait"])

    def test_fait_live_trop_ancien(self):
        code, out, _ = lancer(EXEMPLE, "--aujourdhui", "2027-04-01")
        self.assertIn("daté de plus de 90 jours", out)
        self.assertIn("relecture prévue le 02/01/2027 : dépassée", out)


class Dossier(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.d = Path(self.tmp.name) / "founder"
        self.d.mkdir()

    def tearDown(self):
        self.tmp.cleanup()

    def etat(self, *extra):
        code, out, _ = lancer(self.d, "--aujourdhui", "2026-12-02", *extra)
        return code, out

    def test_dossier_vide_propose_le_grill(self):
        code, out = self.etat()
        self.assertEqual(code, 3)
        self.assertIn("Suivant : /founder-grill", out)

    def test_suivant_choisi_par_le_diagnostic(self):
        (self.d / "projet.md").write_text(EXEMPLE.read_text(encoding="utf-8"), encoding="utf-8")
        code, out = self.etat()
        self.assertEqual(code, 2)
        self.assertIn("Suivant : /founder-clients (choisi par le diagnostic de projet.md)", out)

    def test_diagnostic_ignore_si_le_fichier_existe(self):
        (self.d / "projet.md").write_text(fichier_minimal("02/12/2026", suivant="/founder-clients : entretiens"), encoding="utf-8")
        (self.d / "clients.md").write_text(fichier_minimal("02/12/2026"), encoding="utf-8")
        code, out = self.etat()
        self.assertIn("Suivant : /founder-conseil (conseil.md n'existe pas encore)", out)

    def test_fichier_perime(self):
        (self.d / "projet.md").write_text(fichier_minimal("01/11/2026"), encoding="utf-8")
        (self.d / "offre.md").write_text(fichier_minimal("02/12/2026"), encoding="utf-8")
        (self.d / "finances.md").write_text(fichier_minimal("20/11/2026"), encoding="utf-8")
        code, out = self.etat()
        self.assertEqual(code, 2)
        self.assertIn("finances.md (20/11/2026) est plus ancien que offre.md (02/12/2026) : à refaire avec /founder-finances", out)
        self.assertIn("Suivant : /founder-finances", out)

    def test_dossier_complet_et_a_jour(self):
        for nom in ("projet", "conseil", "marche", "clients", "offre", "finances", "traction", "lancement", "dossier"):
            (self.d / f"{nom}.md").write_text(fichier_minimal("02/12/2026"), encoding="utf-8")
        code, out = self.etat()
        self.assertEqual(code, 0)
        self.assertIn("dossier complet", out)

    def test_json_du_dossier(self):
        (self.d / "projet.md").write_text(fichier_minimal("02/12/2026"), encoding="utf-8")
        code, out = self.etat("--json")
        r = json.loads(out)[0]
        self.assertEqual(r["suivant"], "/founder-conseil")
        self.assertIn("marche.md", r["absents"])


class Lecture(unittest.TestCase):
    def ecrire(self, texte):
        f = tempfile.NamedTemporaryFile("w", suffix=".md", delete=False, encoding="utf-8")
        f.write(texte)
        f.close()
        self.addCleanup(Path(f.name).unlink)
        return f.name

    def test_formats_de_date(self):
        for date in ("02/12/2026", "2026-12-02", "2 décembre 2026", "2 déc. 2026"):
            code, out, _ = lancer(self.ecrire(fichier_minimal(date)), "--aujourdhui", "2026-12-02", "--json")
            self.assertEqual(json.loads(out)[0]["mis_a_jour"], "2026-12-02", date)
            self.assertEqual(code, 0, date)

    def test_retire_sans_source_n_est_pas_a_revoir(self):
        code, out, _ = lancer(self.ecrire(fichier_minimal("02/12/2026", etiquette="RETIRÉ", source="")),
                              "--aujourdhui", "2026-12-02", "--json")
        r = json.loads(out)[0]
        self.assertEqual((r["retirees"], r["a_revoir"]), (1, 0))

    def test_live_sans_source_est_a_revoir(self):
        code, out, _ = lancer(self.ecrire(fichier_minimal("02/12/2026", source="")), "--aujourdhui", "2026-12-02")
        self.assertEqual(code, 2)
        self.assertIn("sans source", out)

    def test_question_ouverte_retiree_non_comptee(self):
        texte = fichier_minimal("02/12/2026") + "\n".join([
            "", "## 11. Questions ouvertes et hypothèses à tester", "",
            "| Question ou hypothèse | Qui y répondra (Skill ou test) | Étiquette | Au | Source |", "|---|---|---|---|---|",
            "| Qui paie ? | /founder-clients | À CONFIRMER | 02/12/2026 | grill |",
            "| Le direct convient-il ? | pilote | RETIRÉ | 02/12/2026 | pilote du 01/12 |", ""])
        _, out, _ = lancer(self.ecrire(texte), "--aujourdhui", "2026-12-02", "--json")
        self.assertEqual(json.loads(out)[0]["questions_ouvertes"], 1)

    def test_premier_passage_sans_dossier(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        code, out, _ = lancer(str(Path(tmp.name) / "founder"))
        self.assertEqual(code, 3)
        self.assertIn("pas encore de projet", out)
        self.assertIn("Suivant : /founder-grill (premier passage)", out)
        self.assertNotIn("ABSENT", out)
        _, out, _ = lancer(str(Path(tmp.name) / "founder"), "--json")
        self.assertEqual(json.loads(out)[0]["suivant"], "/founder-grill")

    def test_fichier_du_parcours_pas_encore_ecrit(self):
        code, out, _ = lancer("/pas/de/founder/finances.md")
        self.assertEqual(code, 3)
        self.assertIn("pas encore écrit, /founder-finances le crée", out)

    def test_absent_et_mauvaise_date(self):
        code, out, _ = lancer("/chemin/qui/n/existe/pas.md")
        self.assertEqual(code, 3)
        self.assertIn("introuvable", out)
        self.assertNotIn("Suivant", out)
        code, _, err = lancer(MODELE, "--aujourdhui", "demain")
        self.assertEqual(code, 1)

    def test_aide(self):
        code, out, _ = lancer("--help")
        self.assertEqual(code, 0)
        self.assertIn("founder/", out)


if __name__ == "__main__":
    unittest.main()

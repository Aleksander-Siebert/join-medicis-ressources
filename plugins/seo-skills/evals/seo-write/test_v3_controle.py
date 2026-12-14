"""Tests de la version 3 de /seo-write : les règles tirées des corrections réelles.

- `article-defauts.md` : un article Assurly (fictif) qui cumule les défauts
  corrigés à la main par l'utilisateur (Partie 9 du cahier des charges v3).
  Chacun doit être signalé, sauf « etc... », écriture de l'auteur.
- `article-propre.md` : l'article conforme, lu avec le même fichier de site,
  ne doit rien signaler de haut ou de moyen (aucun faux positif).
- `glossaire-geo.md` : copie de la page publiée
  joinmedicis.com/glossaire/geo-generative-engine-optimization (mise à jour du
  13 octobre 2026, contenu CC BY 4.0). Les constats attendus sont ceux que
  documente `skills/seo-write/references/modele-glossaire.md`.
"""
import json
import sys
import unittest
from pathlib import Path

ICI = Path(__file__).resolve().parent
PACK = ICI.parents[1]
sys.path.insert(0, str(PACK / "skills" / "seo-write" / "scripts"))
import controle  # noqa: E402

sys.path.insert(0, str(PACK / "commun"))
import affirmations  # noqa: E402
import profils  # noqa: E402

SITE = profils.charger(str(ICI / "site-test.md"))[0]
H1 = json.loads((ICI / "h1-test.json").read_text(encoding="utf-8"))
DEFAUTS = (ICI / "article-defauts.md").read_text(encoding="utf-8")
PROPRE = (ICI / "article-propre.md").read_text(encoding="utf-8")
GLOSSAIRE = (ICI / "glossaire-geo.md").read_text(encoding="utf-8")


class ArticleDefauts(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.r = controle.controler(DEFAUTS, reglages=SITE, h1=H1, longueur=(100, 400))
        cls.c = cls.r["constats"]
        cls.texte = " | ".join(x["constat"] for x in cls.c)

    def trouve(self, morceau, gravite=None, ligne=None):
        ok = [x for x in self.c if morceau in x["constat"]
              and (gravite is None or x["gravite"] == gravite) and (ligne is None or x["ligne"] == ligne)]
        self.assertTrue(ok, f"« {morceau} » absent : {self.texte}")

    def test_verdict(self):
        self.assertEqual(self.r["verdict"], "À REVOIR")

    def test_typographie(self):
        self.trouve("point-virgule", "moyenne", 3)
        self.trouve("tiret cadratin", "moyenne", 9)

    def test_style(self):
        self.trouve("verbe modal d'hésitation : « pourrait »", "moyenne", 11)
        self.trouve("anglicisme : « plan de santé »", "moyenne", 13)

    def test_regles_du_site(self):
        self.trouve("« Chez Assurly » au lieu de « à Assurly »", "haute", 11)
        self.trouve("formulation interdite : « compare plusieurs assureurs »", "haute", 11)
        self.trouve("entreprise privée citée : « Wise »", "haute", 17)
        self.trouve("entreprise privée citée : « Stripe »", "haute", 17)
        self.trouve("prix de la marque", "haute", 25)

    def test_liens(self):
        self.trouve("formule de lien interdite « la page", "moyenne", 13)
        self.trouve("en fin de paragraphe", "moyenne")
        self.trouve("ancre générique « prévoyance »", "moyenne", 19)

    def test_ancre_qui_reprend_la_tete_du_h1_est_acceptee(self):
        self.assertNotIn("« mutuelle expatrié »", self.texte)
        self.assertNotIn("« Caisse des Français de l'étranger »", self.texte)

    def test_etc_suspension_de_l_auteur_garde(self):
        self.assertNotIn("etc", self.texte)

    def test_h1_des_cibles_dans_le_rapport(self):
        l = next(x for x in self.r["liens"] if x["url"] == "/prevoyance-expatrie/")
        self.assertTrue(l["h1_verifie"])
        self.assertTrue(l["h1"].startswith("Prévoyance expatrié"))


class ArticleConforme(unittest.TestCase):
    def test_aucun_faux_positif(self):
        r = controle.controler(PROPRE, reglages=SITE)
        graves = [x for x in r["constats"] if x["gravite"] in ("haute", "moyenne")]
        self.assertEqual(graves, [])
        self.assertEqual(r["verdict"], "PRÊT")
        self.assertEqual(r["liens_internes"], 5)


class GlossaireReel(unittest.TestCase):
    """La page publiée, profil glossaire, réglages de joinmedicis.com."""

    @classmethod
    def setUpClass(cls):
        site = profils.appliquer_profil(profils.charger("joinmedicis.com")[0], "glossaire")
        cls.r = controle.controler(GLOSSAIRE, reglages=site)
        cls.c = {(x["gravite"], x["ligne"], x["constat"].split(" : ")[0].split(" «")[0]) for x in cls.r["constats"]}

    def test_constats_documentes_dans_le_modele(self):
        attendus = {
            ("moyenne", 39, "verbe modal d'hésitation"),
            ("moyenne", 52, "URL en double"),
            ("basse", 27, "pourcentage détaché (règle du site"),
            ("basse", 31, "pourcentage détaché (règle du site"),
            ("basse", 52, "ancre d'un seul mot"),
            ("basse", 57, "voix passive avec complément d'agent"),
        }
        self.assertEqual(self.c, attendus)

    def test_pas_de_faux_positif_propre_au_glossaire(self):
        texte = " | ".join(x["constat"] for x in self.r["constats"])
        for absent in ("H1 (un seul", "H1 dans", "résumé", "gras", "CTA", "mots, hors"):
            self.assertNotIn(absent, texte)

    def test_numeros_de_ligne_du_fichier(self):
        lignes = GLOSSAIRE.splitlines()
        self.assertIn("semblent", lignes[39 - 1])
        self.assertIn("sont déjà cités par", lignes[57 - 1])

    def test_affirmations_sans_source(self):
        r = affirmations.analyser(GLOSSAIRE)
        a_verifier = [x for x in r["affirmations"] if x["statut"] == "sans source"]
        self.assertEqual([x["ligne"] for x in a_verifier], [17, 27, 27, 31])


class ArticleReel(unittest.TestCase):
    """`article-risques.mdx` : copie de l'article publié
    joinmedicis.com/blog/collections/data-protection/risques-telecharger-skill-agent-mcp
    (29 octobre 2026, contenu CC BY 4.0), documenté dans `modele-article-blog.md`."""

    @classmethod
    def setUpClass(cls):
        cls.texte = (ICI / "article-risques.mdx").read_text(encoding="utf-8")
        cls.r = controle.controler(cls.texte, reglages=profils.charger("joinmedicis.com")[0])

    def test_constats_documentes_dans_le_modele(self):
        c = " | ".join(x["constat"] for x in self.r["constats"])
        for attendu in ("4 lien(s) interne(s), attendu 5 à 9", "2146 mots, hors de 800-1500", "title de 725 px",
                        "résumé trop long (4 phrases", "lexique IA : « souligne »", "formule de lien interdite"):
            self.assertIn(attendu, c)
        self.assertEqual(len(self.r["constats"]), 6, c)

    def test_h1_lu_dans_l_entete_et_sources_non_doublees(self):
        c = " | ".join(x["constat"] for x in self.r["constats"])
        self.assertNotIn("H1", c)
        self.assertNotIn("double", c)
        self.assertNotIn("espace manquante", c)

    def test_affirmations_toutes_sourcees(self):
        r = affirmations.analyser(self.texte, ymyl=True)
        self.assertEqual(r["verdict"], "OK")
        self.assertTrue(all(x["statut"] != "sans source" for x in r["affirmations"]))


if __name__ == "__main__":
    unittest.main()

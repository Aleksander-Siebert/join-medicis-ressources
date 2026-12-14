"""Tests du socle v3 : texte_fr (contrôles de texte, bloc méta), profils, liens."""
import sys
import unittest
from pathlib import Path

PACK = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(PACK / "commun"))

import liens  # noqa: E402
import profils  # noqa: E402
import texte_fr as tf  # noqa: E402

NBSP = " "


def constats(texte, **reglages):
    return tf.controles_texte(texte, reglages)


def textes(texte, **reglages):
    return " | ".join(c["constat"] for c in constats(texte, **reglages))


class Typographie(unittest.TestCase):
    def test_point_virgule(self):
        self.assertIn("point-virgule", textes("Le contrat couvre la France ; il s'arrête à la frontière."))

    def test_point_virgule_permis_dans_le_code_et_les_listes_de_mots_cles(self):
        self.assertEqual(textes("```\na; b; c\n```\n\nmutuelle; prévoyance; assurance santé\n"), "")

    def test_tirets_titres_compris(self):
        t = textes("## Verdict rapide – la formule Essentiel\n\nLe texte — une incise.")
        self.assertIn("tiret demi-cadratin", t)
        self.assertIn("tiret cadratin", t)

    def test_pourcentage_insecable_par_defaut(self):
        self.assertIn("espace sécable", textes("Une hausse de 11 % cette année."))
        self.assertIn("pourcentage collé", textes("Une hausse de 11% cette année."))
        self.assertEqual(textes(f"Une hausse de 11{NBSP}% cette année."), "")

    def test_pourcentage_colle_reglage_du_site(self):
        self.assertIn("détaché", textes("Une hausse de 15 % cette année.", pourcentage="colle"))
        self.assertIn("détaché", textes(f"Une hausse de 15{NBSP}% cette année.", pourcentage="colle"))
        self.assertEqual(textes("Une hausse de 15% cette année.", pourcentage="colle"), "")

    def test_gras(self):
        self.assertIn("phrase entière en gras", textes("**Vous devez déclarer votre départ avant de partir.**"))
        self.assertEqual(textes("## Questions fréquentes\n\n**Faut-il une mutuelle à l'étranger ?**\nOui, selon votre pays."), "")

    def test_etc(self):
        self.assertIn("énumération géographique", textes("Le contrat couvre l'Europe, l'Asie, l'Afrique, etc."))
        self.assertEqual(textes("Gardez vos factures, vos devis, vos relevés, etc...", etc_suspension="oui"), "")


class Style(unittest.TestCase):
    def test_modal_par_defaut(self):
        self.assertIn("verbe modal", textes("Cette formule pourrait vous convenir."))
        self.assertEqual(textes("Cette formule pourrait vous convenir.", modaux="autorises"), "")

    def test_modal_du_texte_d_origine_liste_a_part(self):
        phrase = "Cette formule pourrait vous convenir."
        c = tf.controles_texte(phrase + " Le contrat couvre la France.", None, origine=phrase)
        self.assertEqual([(x["gravite"], x["famille"]) for x in c], [("info", "origine")])

    def test_naviguer_au_figure_seulement(self):
        self.assertIn("lexique IA", textes("Il faut naviguer dans les garanties."))
        self.assertEqual(textes("Le bateau navigue vers Lisbonne."), "")

    def test_chez_marque(self):
        c = constats("Chez Assurly, vous signez en ligne.", marques=["Assurly"])
        self.assertEqual([(x["gravite"], x["famille"]) for x in c], [("haute", "maison")])

    def test_anglicismes_et_exceptions(self):
        self.assertIn("anglicisme", textes("Choisissez un plan de santé adapté."))
        self.assertEqual(textes("Le plan PPO donne accès au réseau. Préparez un plan de trésorerie."), "")


class BlocMeta(unittest.TestCase):
    ARTICLE = "# Titre\n\nUn texte de cinq mots.\n\n---\n\nTitle tag : Un title\nMéta description : Une description\n"

    def test_libelles_title_tag_et_meta_description(self):
        corps, bloc = tf.separer_meta(self.ARTICLE)
        self.assertNotIn("Title tag", corps)
        m = tf.lire_meta(bloc)
        self.assertEqual((m["title"], m["description"]), ("Un title", "Une description"))

    def test_bloc_meta_hors_du_compte_de_mots(self):
        self.assertEqual(tf.mots(self.ARTICLE), tf.mots("# Titre\n\nUn texte de cinq mots.\n"))

    def test_filet_sans_libelle_reste_dans_le_corps(self):
        t = "# Titre\n\nAvant.\n\n---\n\nAprès le filet.\n"
        self.assertIn("Après le filet", tf.separer_meta(t)[0])

    def test_entete_yaml_et_decalage(self):
        t = "---\ntitle: Le H1\ndescription: La meta\n---\n\nUn texte ; ici.\n"
        self.assertEqual(tf.titre_entete(t), "Le H1")
        self.assertEqual(tf.decalage(t), 4)
        self.assertEqual(constats(t)[0]["ligne"], 6)


class Profils(unittest.TestCase):
    def test_site_du_pack(self):
        r, f = profils.charger("https://www.joinmedicis.com/blog/un-article")
        self.assertEqual(f.name, "joinmedicis.com.md")
        self.assertEqual((r["pourcentage"], r["modaux"], tuple(r["longueur"])), ("colle", "interdits", (800, 1500)))

    def test_section_reglages_des_controles(self):
        r = profils.lire_reglages("# Site\n\n## Réglages des contrôles\n\n- pourcentage : colle\n- marques : A | B\n\n## Autre\n\n- resume : non\n")
        self.assertEqual((r["pourcentage"], r["marques"], r["resume"]), ("colle", ["A", "B"], "oui"))

    def test_modele_vide_garde_les_defauts(self):
        r, _ = profils.charger(str(PACK / "templates" / "site-context.md"))
        self.assertEqual(r, dict(profils.defauts(), domaine=""))

    def test_profil_glossaire(self):
        r = profils.appliquer_profil(profils.defauts(), "glossaire")
        self.assertEqual((r["resume"], r["h1_attendu"], tuple(r["liens_internes"])), ("non", "non", (1, 9)))

    def test_domaine_inconnu(self):
        r, f = profils.charger("site-inconnu.example")
        self.assertIsNone(f)
        self.assertEqual(r["domaine"], "site-inconnu.example")


class Liens(unittest.TestCase):
    def analyser(self, texte, **kw):
        reglages = kw.pop("reglages", {"liens_internes": (1, 9)})
        return liens.analyser(texte, reglages, domaine="assurly.example", **kw)

    def textes(self, texte, **kw):
        return " | ".join(c["constat"] for c in self.analyser(texte, **kw)["constats"])

    def test_nombre_de_liens(self):
        t = "Le contrat couvre la [prévoyance indépendant](/prevoyance/) dès le premier jour.\n"
        self.assertIn("attendu 5 à 9", " | ".join(c["constat"] for c in liens.analyser(t, {})["constats"]))

    def test_un_lien_par_reponse_de_faq(self):
        t = "## Questions fréquentes\n\n**Faut-il une prévoyance ?**\nLa [prévoyance](/a/) et la [mutuelle](/b/) se complètent.\n"
        self.assertIn("2 liens dans une même réponse de FAQ", self.textes(t))

    def test_doublon_interne_mais_pas_source_externe(self):
        t = ("La [mutuelle indépendant](/mutuelle/) rembourse vos soins courants chaque mois.\n\n"
             "Le taux monte de 3% ([Insee](https://insee.fr/a)) et de 4% ([Insee](https://insee.fr/a)) selon l'âge.\n\n"
             "Comparez la [mutuelle indépendant](/mutuelle/) avant de signer quoi que ce soit.\n")
        t = self.textes(t)
        self.assertIn("URL en double : /mutuelle/", t)
        self.assertNotIn("insee", t)

    def test_liens_externes_interdits(self):
        t = "Selon le [site officiel](https://www.service-public.fr/x), le délai est court pour tous.\n"
        self.assertIn("lien externe interdit", self.textes(t, reglages={"liens_externes": "non", "liens_internes": (0, 9)}))

    def test_formules_interdites(self):
        for phrase in ("La page [Mutuelle](/m/) détaille les garanties de chaque formule.",
                       "Notre guide montre comment [choisir sa mutuelle](/m/) en trois points.",
                       "Pour en savoir plus, lisez la [mutuelle indépendant](/m/) en entier."):
            self.assertIn("formule de lien interdite", self.textes(phrase + "\n"), phrase)

    def test_refonte_url_perdue_et_lien_a_completer(self):
        ancien = "Voir la [prévoyance](/prevoyance/) et la [mutuelle](/mutuelle/) pour tout savoir.\n"
        nouveau = "La [mutuelle indépendant](/mutuelle/) et la [prévoyance indépendant]((lien)) se complètent bien.\n"
        r = self.analyser(nouveau, ancien=ancien)
        self.assertEqual(r["urls_perdues"], ["/prevoyance/"])
        t = " | ".join(c["constat"] for c in r["constats"])
        self.assertIn("URL de l'ancien article perdue", t)
        self.assertIn("« (lien) » à compléter : « prévoyance indépendant »", t)
        r = self.analyser("La [prévoyance indépendant](lien) protège vos revenus pendant un arrêt.\n")
        self.assertEqual(r["liens"][0]["url"], "(lien)")

    def test_lien_vers_soi_et_sans_url(self):
        t = "Revoir la [mutuelle indépendant](/blog/mutuelle/) et la [prévoyance]() pour finir le dossier.\n"
        t = self.textes(t, url_page="https://assurly.example/blog/mutuelle/")
        self.assertIn("lien vers la page elle-même", t)
        self.assertIn("lien sans URL", t)

    def test_ancre_et_h1(self):
        cas = [("AEO", "AEO (Answer Engine Optimization)", True),
               ("prévoyance", "Prévoyance expatrié : arrêt de travail, invalidité et décès", True),
               ("mutuelle expatrié", "Mutuelle expatrié : compléter la Caisse des Français de l'étranger", False),
               ("installer un Skill sur votre IA", "Comment installer un Skill sur votre IA (Claude, ChatGPT, Gemini, Mistral)", False),
               ("télécharger un Skill depuis GitHub", "Comment télécharger un Skill depuis GitHub (4 méthodes testées)", False)]
        for ancre, h1, attendu in cas:
            self.assertEqual(liens.ancre_generique(ancre, h1), attendu, ancre)

    def test_numeros_de_ligne_avec_entete_yaml(self):
        t = "---\ntitle: X\n---\n\nLa [mutuelle](/m/) et la [mutuelle](/m/) encore une fois ici.\n"
        r = self.analyser(t)
        self.assertEqual({x["ligne"] for x in r["liens"]}, {5})


if __name__ == "__main__":
    unittest.main()

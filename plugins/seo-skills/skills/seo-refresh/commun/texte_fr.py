#!/usr/bin/env python3
"""texte_fr.py : outils de texte français partagés par les scripts du pack SEO.

Module importé, pas lancé. Sans dépendance. Fonctions :

  fold(s)            minuscules sans accents
  racine(mot)        racinisation légère : « assurance », « assurances »,
                     « assurer », « assuré » donnent la même racine
  termes(texte)      mots utiles racinisés (sans mots vides)
  mots(texte)        nombre de mots (Markdown retiré)
  phrases(texte)     découpage en phrases (abréviations françaises tenues)
  plan(markdown)     titres H1 à H4 avec le texte de chaque section
  vecteurs(docs)     TF-IDF sur des listes de termes ; cosinus(a, b)

Contrôles de texte partagés (version 3) :

  separer_meta(texte)      (corps, bloc méta) : en-tête « --- » du fichier,
                           ligne « --- » suivie du bloc méta, « BLOC MÉTA »,
                           « Title : » ou « Title tag : »
  lire_meta(bloc)          title, description, mot-clé, slug du bloc méta
  decaler(constats, texte) numéros de ligne du corps → lignes du fichier (en-tête YAML)
  corps_visible(texte)     le texte que le lecteur voit : sans en-tête, sans
                           bloc méta, sans URL ni code
  controles_texte(texte, reglages, origine=None)
                           typographie, style et règles du site : point-virgule,
                           tirets, pourcentage, gras, « etc. » géographique,
                           modaux, lexique IA, « chez <marque> », anglicismes
                           d'assurance, mots et entreprises interdits, prix de
                           la marque. Rend une liste de constats.

Chaque script du pack l'importe ainsi, qu'il soit dans un Skill seul
(skills/<nom>/scripts/ → skills/<nom>/commun/) ou dans le ZIP claude.ai
(modules/<nom>/scripts/ → commun/ à la racine) :

    ICI = Path(__file__).resolve().parent
    for c in (ICI.parent / "commun", ICI.parents[2] / "commun"):
        if (c / "texte_fr.py").exists():
            sys.path.insert(0, str(c)); break
    import texte_fr
"""

import math
import re
import unicodedata
from collections import Counter

MOTS_VIDES = set("""
a ah ai aie aient aies ait alors apres as au aucun aucune aujourd aupres aussi autre autres aux avaient avais avait
avant avec avez aviez avions avoir avons ayant bon c ca car ce ceci cela celle celles celui cependant certain
certaines certains ces cet cette ceux chaque chez ci comme comment contre d dans de des deux dire dit doit donc dont du
durant e elle elles en encore entre es est et etaient etait etant ete etre eu eux faire fait faut il ils j je jusqu l
la la le les leur leurs lors lui m ma mais me meme mes moi moins mon n ne ni non nos notre nous o on ont ou ou par parce
pas pendant peu peut plus plusieurs pour pourquoi qu quand que quel quelle quelles quels qui quoi s sa sans se selon
ses si sien soit son sont sous suis sur t ta tandis te tes toi ton tous tout toute toutes tres tu un une unes uns vers
voici voila vos votre vous vu y quoi faut cas ainsi etc afin lequel laquelle lesquels lesquelles celle-ci
the and for with your you are how what why www http https html php com
""".split())

MOT = re.compile(r"[a-zàâäçéèêëîïôöùûüÿœæ0-9]+(?:['’][a-zàâäçéèêëîïôöùûüÿœæ]+)?", re.I)

# Suffixes retirés après le pluriel, du plus long au plus court.
_SUFFIXES = ("issements", "issement", "ements", "ement", "ations", "ation", "itions", "ition", "atrices", "atrice",
             "ateurs", "ateur", "euses", "euse", "eurs", "eur", "ables", "able", "ibles", "ible", "iques", "ique",
             "ismes", "isme", "istes", "iste", "ites", "ite", "ances", "ance", "ences", "ence", "ments", "ment",
             "ions", "ion",
             "ees", "ee", "er", "ez", "es", "e")


# Équivalences génériques du vocabulaire commercial (après racinisation).
# Volontairement courtes : pas de synonymes métier, que le Skill juge à la lecture.
EQUIVALENCES = {
    "tarif": "prix", "cout": "prix", "coute": "prix",
    "deduction": "deduct", "deduir": "deduct", "deductibl": "deduct",
    "comparatif": "compar", "comparaison": "compar", "comparais": "compar",
    "gratuit": "gratuit", "offert": "gratuit",
}


def fold(s):
    """Minuscules sans accents, œ et æ dépliés."""
    s = s.lower().replace("œ", "oe").replace("æ", "ae").replace("’", "'")
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def racine(mot):
    """Racinisation légère et stable du français (pas un lemmatiseur).

    Objectif : que le singulier, le pluriel, le nom et le verbe d'une même
    famille se rapprochent (« remboursement », « rembourser »,
    « remboursé »). Une racine fait au moins 4 lettres.
    """
    w = fold(mot)
    if "'" in w:
        w = w.split("'", 1)[1] or w
    if len(w) > 4 and w[-1] in "sx" and not w.endswith(("ss", "ux")):
        w = w[:-1]
    elif len(w) > 5 and w.endswith("aux"):
        w = w[:-3] + "al"
    for suf in _SUFFIXES:
        if w.endswith(suf) and len(w) - len(suf) >= 4:
            w = w[: -len(suf)]
            break
    return EQUIVALENCES.get(w, w)


def termes(texte, garder_nombres=False):
    """Mots utiles racinisés, dans l'ordre du texte."""
    out = []
    for w in MOT.findall(texte):
        f = fold(w)
        if "'" in f:
            f = f.split("'", 1)[1]
        if f in MOTS_VIDES or len(f) < 3:
            continue
        if f.isdigit() and not garder_nombres:
            continue
        out.append(racine(f))
    return out


def sans_markdown(texte):
    """Texte brut : liens gardés en texte, marques Markdown retirées."""
    t = re.sub(r"```.*?```", " ", texte, flags=re.S)
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", t)
    t = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", t)
    t = re.sub(r"^\s{0,3}#{1,6}\s*", "", t, flags=re.M)
    t = re.sub(r"^\s*(?:[-*+]|\d+[.)])\s+", "", t, flags=re.M)
    t = re.sub(r"^\s*>\s?", "", t, flags=re.M)
    t = re.sub(r"[*_`]{1,3}", "", t)
    t = re.sub(r"^\|.*\|$", lambda m: m.group(0).replace("|", " "), t, flags=re.M)
    return t


def mots(texte):
    """Nombre de mots visibles (Markdown, URL, en-tête et bloc méta retirés, « l'assurance » = 1 mot)."""
    return len(MOT.findall(sans_markdown(corps_visible(texte))))


_ABREV = ("M.", "MM.", "Mme.", "Dr.", "Pr.", "p.", "art.", "n°.", "etc.", "cf.", "ex.", "env.", "av.", "bd.", "St.")


def phrases(texte):
    """Découpe en phrases. Garde ensemble « M. Dupont », « art. L. 122-1 », « 2,5 % »."""
    t = sans_markdown(texte)
    t = re.sub(r"\s+", " ", t).strip()
    if not t:
        return []
    proteges = {}
    for i, a in enumerate(_ABREV):
        t = re.sub(r"(?<![A-Za-zÀ-ÿ])" + re.escape(a) + r"(?= )", a[:-1] + f"\x00{i}\x00", t)
    t = re.sub(r"\b([A-Z])\. (?=[A-Z0-9])", lambda m: m.group(1) + "\x01 ", t)  # initiales, « L. 122-1 »
    morceaux = re.split(r"(?<=[.!?…])\s+(?=[«\"A-ZÀ-Ý0-9{])", t)
    out = []
    for m in morceaux:
        for i, a in enumerate(_ABREV):
            m = m.replace(f"\x00{i}\x00", ".")
        out.append(m.replace("\x01", ".").strip())
    return [p for p in out if p]


TITRE = re.compile(r"^(#{1,4})\s+(.+?)\s*#*\s*$")


def plan(markdown):
    """Liste des sections : niveau, titre, texte propre, numéro de ligne.

    Accepte aussi un plan écrit « H2 : titre » ou « H2 Titre → description »
    (sortie de /seo-brief) : la description après « → » devient le texte.
    """
    sections = []
    courant = None
    for n, ligne in enumerate(markdown.splitlines(), 1):
        m = TITRE.match(ligne)
        if not m:
            m2 = re.match(r"^\s*(?:[-*]\s*)?H([1-4])\s*[:.\-]?\s+(.+)$", ligne)
            if m2:
                niveau, reste = int(m2.group(1)), m2.group(2)
                titre, _, desc = reste.partition("→")
                courant = {"niveau": niveau, "titre": titre.strip(), "texte": desc.strip(), "ligne": n}
                sections.append(courant)
                continue
        if m:
            courant = {"niveau": len(m.group(1)), "titre": m.group(2).strip(), "texte": "", "ligne": n}
            sections.append(courant)
        elif courant is not None:
            courant["texte"] += ligne + "\n"
        else:
            if ligne.strip():
                sections.append({"niveau": 0, "titre": "", "texte": ligne + "\n", "ligne": n})
                courant = sections[-1]
    return sections


def vecteurs(docs):
    """TF-IDF normalisé pour une liste de listes de termes."""
    df = Counter()
    tfs = []
    for d in docs:
        tf = Counter(d)
        tfs.append(tf)
        df.update(tf.keys())
    n = len(docs)
    out = []
    for tf in tfs:
        v = {t: (1 + math.log(c)) * math.log((1 + n) / (1 + df[t]) + 1) for t, c in tf.items()}
        norme = math.sqrt(sum(x * x for x in v.values())) or 1.0
        out.append({t: x / norme for t, x in v.items()})
    return out


def cosinus(a, b):
    if len(a) > len(b):
        a, b = b, a
    return sum(x * b.get(t, 0.0) for t, x in a.items())


def recouvrement(petit, grand):
    """Part des termes de `petit` présents dans `grand` (0 à 1)."""
    p = set(petit)
    return len(p & set(grand)) / len(p) if p else 0.0


# ---------------------------------------------------------------------------
# Version 3 : bloc méta, texte visible et contrôles de texte partagés.
# ---------------------------------------------------------------------------

LIBELLES_META = r"(?:BLOC M[ÉE]TA|Bloc m[ée]ta|Title(?: tag)?|Balise title|M[ée]ta description|Meta description|Mot-cl[ée]s?(?: principal)?|Slug)"
_DEBUT_META = re.compile(r"^\s*(?:[-*]\s*)?(?:#+\s*)?(?:BLOC M[ÉE]TA|Bloc m[ée]ta)\b.*$|^\s*(?:[-*]\s*)?(?:Title(?: tag)?|Balise title)\s*(?:\(.*?\))?\s*:",
                         re.M | re.I)


def _entete(texte):
    """En-tête YAML en tête de fichier (« --- … --- ») : (en-tête, reste)."""
    m = re.match(r"\A\ufeff?---[ \t]*\n(.*?)\n---[ \t]*(?:\n|\Z)", texte, re.S)
    if m:
        return m.group(1), texte[m.end():]
    return "", texte


def separer_meta(texte):
    """(corps, bloc méta). Le bloc méta est :
    - l'en-tête « --- » du fichier (title, metaTitle, description, excerpt) ;
    - ou tout ce qui suit une ligne « --- » suivie d'un libellé méta ;
    - ou tout ce qui suit « BLOC MÉTA », « Title : », « Title tag : ».
    Une ligne « --- » sans libellé méta après elle reste dans le corps (filet)."""
    entete, reste = _entete(texte)
    decal = len(texte) - len(reste)
    for m in re.finditer(r"^[ \t]*---[ \t]*$", reste, re.M):
        if re.search(r"^\s*(?:[-*]\s*)?(?:#+\s*)?" + LIBELLES_META + r"\b", reste[m.end():], re.M | re.I):
            return texte[decal:decal + m.start()], (entete + "\n" + reste[m.end():]).strip()
    m = _DEBUT_META.search(reste)
    if m:
        return texte[decal:decal + m.start()], (entete + "\n" + reste[m.start():]).strip()
    return texte[decal:], entete


def decalage(texte):
    """Nombre de lignes de l'en-tête YAML : à ajouter aux numéros de ligne comptés
    dans le corps pour retrouver la ligne du fichier."""
    _, reste = _entete(texte)
    return texte[:len(texte) - len(reste)].count("\n")


def decaler(constats, texte):
    """Numéros de ligne du corps → numéros de ligne du fichier."""
    d = decalage(texte)
    if d:
        for c in constats:
            if c.get("ligne"):
                c["ligne"] += d
    return constats


def lire_meta(bloc):
    """Champs du bloc méta. Accepte « Title : », « Title tag : », « Meta description : »,
    « Méta description : » et l'en-tête YAML (metaTitle, title, excerpt, description)."""
    def champ(*noms):
        for n in noms:
            m = re.search(r"^\s*[-*]?\s*" + n + r"\s*(?:\(.*?\))?\s*:\s*(.+)$", bloc, re.M | re.I)
            if m:
                return m.group(1).strip().strip("«»\"' ")
        return ""
    return {"title": champ("meta ?title", "title tag", "balise title", "title"),
            "description": champ("m[ée]ta description", "excerpt", "description"),
            "mot_cle": champ("mot-cl[ée] principal", "mot-cl[ée]"), "slug": champ("slug")}


def titre_entete(texte):
    """Le H1 porté par l'en-tête du fichier (title, sinon metaTitle), s'il existe."""
    entete, _ = _entete(texte)
    for cle in ("title", "metaTitle"):
        m = re.search(r"^\s*" + cle + r"\s*:\s*(.+)$", entete, re.M)
        if m:
            return m.group(1).strip().strip("\"'")
    return ""


def corps_visible(texte):
    """Ce que le lecteur voit : sans en-tête ni bloc méta, sans blocs de code,
    sans URL (les ancres des liens restent), sans balises MDX."""
    corps, _ = separer_meta(texte)
    t = re.sub(r"```.*?```", " ", corps, flags=re.S)
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", t)
    t = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", t)
    t = re.sub(r"https?://\S+", " ", t)
    t = re.sub(r"<[A-Za-z/][^>]*>", " ", t)
    return t


# Réglages par défaut des contrôles ; un fichier de site les remplace (commun/profils.py).
REGLAGES_DEFAUT = {
    "pourcentage": "insecable",   # insecable (« 11 % »), colle (« 15% »), libre
    "etc_suspension": "non",      # oui : « etc... » est la règle du site
    "modaux": "interdits",        # interdits ou autorises
    "marques": [],                # « à Marque », jamais « chez Marque »
    "interdits": [],              # formulations interdites par le site
    "entreprises_interdites": [], # entreprises privées à ne jamais citer
    "prix_marque": "autorise",    # interdit : aucun prix de la marque
    "anglicismes": "oui",         # plan, network, premium, deductible
}


def _reglages(r):
    out = dict(REGLAGES_DEFAUT)
    out.update({k: v for k, v in (r or {}).items() if v not in (None, "")})
    return out


def _ligne(texte, idx):
    return texte.count("\n", 0, idx) + 1


def _masquer(texte, motifs):
    """Remplace par des espaces (positions et lignes conservées) ce qui n'est pas de la prose."""
    def blanc(m):
        return re.sub(r"[^\n]", " ", m.group(0))
    for rx in motifs:
        texte = re.sub(rx, blanc, texte, flags=re.S | re.M)
    return texte


def prose(corps, titres=True):
    """Le corps sans code, URL, entités HTML, balises MDX ; les titres gardés ou masqués."""
    motifs = [r"```.*?```", r"`[^`\n]*`", r"\]\(\(lien\)\)", r"\]\([^)\n]*\)", r"https?://\S+", r"&[a-z]+;|&#\d+;",
              r"<[A-Za-z/][^>\n]*>", r"^[ \t]*\|?[ \t]*:?-{3,}[^\n]*$"]
    if not titres:
        motifs.append(r"^#{1,6}[ \t][^\n]*$")
    return _masquer(corps, motifs)


MODAUX = re.compile(r"\b(?:peut-[êe]tre|pourr(?:ais|ait|aient|iez|ions)|devr(?:ais|ait|aient|iez|ions)|"
                    r"il semblerai?t|semblerai(?:t|ent)|sembl(?:e|ent)|il se peut|[ée]ventuellement|potentiellement|probablement)\b", re.I)

LEXIQUE_IA = [
    (r"\bil est (?:crucial|essentiel|primordial) (?:de|que)\b", "lexique IA", "« il est crucial de » : dire ce qu'il faut faire"),
    (r"\bcrucia(?:l|le|les|ux)\b", "lexique IA", "Mot passe-partout : dire ce qui compte et pourquoi."),
    (r"\bincontournables?\b", "lexique IA", "Mot passe-partout : dire ce qui compte et pourquoi."),
    (r"\bincroyables?\b", "lexique IA", "Exagération : donner le fait."),
    (r"\bspectre (?:de|des) garanties\b", "lexique IA", "Écrire « garanties »."),
    (r"\btissus?\b(?! (?:d'ameublement|imprim\w+|synth\w+|coton))", "lexique IA", "« tissu » au sens figuré : nommer la chose."),
    (r"\bsoulign(?:e|es|ent|er|ant|é|ée|és|ées|ons|ez)\b", "lexique IA", "Dire le fait directement."),
    (r"\bpaysage (?:en (?:constante |perp[ée]tuelle )?[ée]volution|en mutation|changeant)\b", "lexique IA", "Cliché : dire ce qui change."),
    (r"\bvibrant(?:e|s|es)?\b", "lexique IA", "Calque de l'anglais : dire ce qu'on veut dire."),
    (r"\br[ée]volutionnaires?\b", "lexique IA", "Exagération : donner le fait."),
    (r"\bnavigu(?:er|e|es|ent|ons|ez|ant|é|ée)\s+(?:dans|à travers|entre|parmi|au sein)\b", "lexique IA",
     "« naviguer dans » au sens figuré : écrire « s'y retrouver », « choisir »."),
    (r"\bpivota(?:l|le|ls|les|ux)\b", "lexique IA", "Anglicisme : « central », « décisif »."),
    (r"\bil convient de (?:noter|souligner|rappeler)(?: que)?\b", "transition toute faite", "Supprimer : la phrase suivante suffit."),
    (r"\bil est important de (?:souligner|noter|rappeler)(?: que)?\b", "transition toute faite", "Supprimer : la phrase suivante suffit."),
    (r"\bdans ce contexte\b", "transition toute faite", "Supprimer : la phrase suivante suffit."),
    (r"\bforce est de constater(?: que)?\b", "transition toute faite", "Supprimer : la phrase suivante suffit."),
    (r"\bnon seulement\b[^.!?\n]{1,90}\bmais (?:aussi|[ée]galement)\b", "structure d'IA", "« non seulement… mais aussi » : une phrase, un fait."),
    (r"\b(?:se positionne(?:nt)? comme|s'impose(?:nt)? comme|sert de|servent de|fait office de|joue(?:nt)? un r[ôo]le (?:cl[ée]|crucial|essentiel|majeur|central))\b",
     "verbe d'état gonflé", "Écrire « est » ou « sont »."),
]

ANGLICISMES = [
    (r"\bplans? (?:de sant[ée]|sant[ée]|d'assurance|assurance|m[ée]dica(?:l|ux)|dentaires?|d'hospitalisation|hospitalisation|"
     r"de couverture|de soins|internationa(?:l|ux)|expatri[ée]s?|famille|individuels?|collectifs?)\b",
     "« plan » pour un produit d'assurance : écrire contrat, formule ou assurance santé"),
    (r"\b(?:souscri(?:re|vez|t|s)|choisi(?:r|ssez|t)|comparer?|comparez)\s+(?:à\s+)?(?:un|le|ce|votre|notre|vos|nos|les|des)\s+plans?\b(?!\s+(?:PPO|HMO|EPO|POS|HDHP|de tr[ée]sorerie))",
     "« plan » pour un produit d'assurance : écrire contrat, formule ou assurance santé"),
    (r"\bnetworks?\b", "« network » : écrire « réseau »"),
    (r"\bpremiums?\b", "« premium » (prime d'assurance) : écrire « prime »"),
    (r"\bdeductibles?\b", "« deductible » : écrire « franchise »"),
]

LIEUX = re.compile(r"\b(?:Europe|Asie|Afrique|Am[ée]rique(?: du Nord| du Sud| latine)?|Oc[ée]anie|Moyen-Orient|Maghreb|Antilles|"
                   r"[ÉE]tats-Unis|USA|Canada|Mexique|Br[ée]sil|Royaume-Uni|Irlande|Espagne|Portugal|Italie|Allemagne|Belgique|Suisse|"
                   r"Luxembourg|Pays-Bas|Chine|Japon|Inde|Singapour|Tha[ïi]lande|Vietnam|Australie|[ÉE]mirats|Duba[ïi]|Maroc|Tunisie|"
                   r"S[ée]n[ée]gal|C[ôo]te d'Ivoire|Floride|Californie|Texas|New York|Qu[ée]bec|Londres|Paris|Lisbonne)\b")


def _constat(gravite, famille, quoi, ligne=None, conseil="", **extra):
    c = {"gravite": gravite, "famille": famille, "constat": quoi, "ligne": ligne, "conseil": conseil}
    c.update(extra)
    return c


def _liste_de_mots_cles(ligne):
    """Une ligne de mots-clés techniques (« seo; geo; aeo ») : chaque morceau fait 4 mots au plus."""
    morceaux = [m.strip(" -*") for m in ligne.split(";") if m.strip(" -*")]
    return len(morceaux) >= 2 and all(len(m.split()) <= 4 and not re.search(r"[.!?]$", m) for m in morceaux)


def _phrase_autour(texte, idx):
    debut = max(texte.rfind(c, 0, idx) for c in ".!?\n") + 1
    fins = [texte.find(c, idx) for c in ".!?\n"]
    fin = min([f for f in fins if f != -1] or [len(texte)])
    return " ".join(texte[debut:fin + 1].split())


def controles_texte(texte, reglages=None, origine=None):
    """Contrôles de typographie, de style et de règles du site sur un article Markdown.

    `reglages` : dictionnaire (voir REGLAGES_DEFAUT, commun/profils.py).
    `origine` : texte d'origine d'une correction chirurgicale ; les modaux qui
    s'y trouvaient déjà sont rendus à part (famille « origine »), pas comptés.
    """
    r = _reglages(reglages)
    corps, _ = separer_meta(texte)
    p = prose(corps)            # titres compris : un tiret dans un titre est un défaut
    pt = prose(corps, titres=False)
    out = []

    # Point-virgule : virgule ou deux phrases (sauf code et listes de mots-clés).
    for m in re.finditer(r";", p):
        ligne_txt = p[p.rfind("\n", 0, m.start()) + 1: (p.find("\n", m.start()) + 1 or len(p))]
        if _liste_de_mots_cles(ligne_txt):
            continue
        out.append(_constat("moyenne", "typographie", f"point-virgule : « {_phrase_autour(p, m.start())[:80]} »",
                            _ligne(p, m.start()), "Une virgule, ou deux phrases."))

    # Tirets cadratin et demi-cadratin, titres et encadrés compris.
    for m in re.finditer(r"[—–]", p):
        nom = "tiret cadratin" if m.group(0) == "—" else "tiret demi-cadratin"
        out.append(_constat("moyenne", "typographie", f"{nom} « {m.group(0)} » : « {_phrase_autour(p, m.start())[:80]} »",
                            _ligne(p, m.start()),
                            "Virgule, deux-points ou reformulation ; une plage de nombres s'écrit « 10 à 20 » ou « 10-20 »."))

    # Pourcentage selon le réglage du site.
    if r["pourcentage"] == "insecable":
        for m in re.finditer(r"\d( )%", p):
            out.append(_constat("basse", "typographie", "espace sécable avant « % » (le % peut passer à la ligne)",
                                _ligne(p, m.start()), "Une espace insécable : « 11 % »."))
        for m in re.finditer(r"\d+(?:[.,]\d+)?%", p):
            out.append(_constat("basse", "typographie", f"pourcentage collé « {m.group(0)} »",
                                _ligne(p, m.start()), "En français : « 11 % », avec une espace insécable."))
    elif r["pourcentage"] == "colle":
        for m in re.finditer(r"\d[   ]%", p):
            out.append(_constat("basse", "typographie", "pourcentage détaché (règle du site : « 15% »)",
                                _ligne(p, m.start()), "Coller le % au nombre, comme le veut le site."))

    # Gras : une notion, jamais une phrase entière. Une question de FAQ seule sur sa ligne reste permise.
    for m in re.finditer(r"\*\*([^*\n]+)\*\*|__([^_\n]+)__", corps):
        g = (m.group(1) or m.group(2)).strip()
        ligne_txt = corps[corps.rfind("\n", 0, m.start()) + 1: (corps.find("\n", m.end()) if corps.find("\n", m.end()) != -1 else len(corps))]
        question_faq = ligne_txt.strip() == m.group(0).strip() and g.endswith("?")
        if not question_faq and (len(g.split()) >= 8 or re.search(r"[.!]\s*$", g)):
            out.append(_constat("moyenne", "forme", f"phrase entière en gras : « {g[:60]} »", _ligne(corps, m.start()),
                                "Le gras marque une notion clé, jamais une phrase."))

    # « etc. » qui clôt une énumération de lieux : nommer toutes les zones.
    for m in re.finditer(r"\betc\b\.?(?:\.\.|…)?", pt):
        avant = pt[max(0, m.start() - 160):m.start()]
        if len(LIEUX.findall(avant)) >= 2:
            out.append(_constat("basse", "style", "« etc. » à la fin d'une énumération géographique",
                                _ligne(pt, m.start()), "Nommer toutes les zones concernées."))

    # Modaux d'hésitation (voix active, style affirmatif).
    if r["modaux"] != "autorises":
        phrases_origine = {" ".join(x.split()).lower() for x in phrases(origine)} if origine else set()
        for m in MODAUX.finditer(pt):
            phrase = _phrase_autour(pt, m.start())
            deja = origine is not None and (" ".join(phrase.split()).lower() in phrases_origine
                                           or (m.group(0).lower() in origine.lower() and phrase.lower() in origine.lower()))
            if deja:
                out.append(_constat("info", "origine", f"modal du texte d'origine : « {m.group(0)} »", _ligne(pt, m.start()),
                                    "Laissé tel quel : la correction ne porte pas sur ce passage."))
            else:
                out.append(_constat("moyenne", "style", f"verbe modal d'hésitation : « {m.group(0)} »", _ligne(pt, m.start()),
                                    "Voix active et style affirmatif : dire ce qui est, ou ce qui dépend du contrat."))

    # Lexique IA et structures toutes faites.
    for rx, nom, conseil in LEXIQUE_IA:
        for m in re.finditer(rx, pt, re.I):
            out.append(_constat("moyenne", "style", f"{nom} : « {m.group(0)[:60]} »", _ligne(pt, m.start()), conseil))

    # Marques : « à Marque », jamais « chez Marque ».
    for marque in r["marques"]:
        for m in re.finditer(r"\bchez\s+" + re.escape(marque) + r"\b", pt, re.I):
            out.append(_constat("haute", "maison", f"« {m.group(0)} » au lieu de « à {marque} »", _ligne(pt, m.start())))

    # Anglicismes d'assurance.
    if r["anglicismes"] != "non":
        for rx, conseil in ANGLICISMES:
            for m in re.finditer(rx, pt, re.I):
                if re.match(r"plans?\s+(?:PPO|HMO|EPO|POS|HDHP)\b", pt[m.start():], re.I):
                    continue
                out.append(_constat("moyenne", "maison", f"anglicisme : « {m.group(0)} »", _ligne(pt, m.start()), conseil))

    # Formulations interdites par le site.
    for f in r["interdits"]:
        for m in re.finditer(r"(?<!\w)" + re.escape(f) + r"(?!\w)", pt, re.I):
            out.append(_constat("haute", "maison", f"formulation interdite : « {m.group(0)} »", _ligne(pt, m.start())))

    # Entreprises privées à ne pas citer.
    for e in r["entreprises_interdites"]:
        for m in re.finditer(r"(?<!\w)" + re.escape(e) + r"(?!\w)", pt):
            out.append(_constat("haute", "maison", f"entreprise privée citée : « {e} »", _ligne(pt, m.start()),
                                "Seuls les organismes publics sont nommés, en exemple comme en source."))

    # Prix de la marque.
    if r["prix_marque"] == "interdit" and r["marques"]:
        prix = re.compile(r"(?:\d[\d   ]*(?:[.,]\d+)?\s?(?:€|euros?\b)|€\s?\d)", re.I)
        mots_prix = re.compile(r"\b(?:prix|tarifs?|co[ûu]te?n?t?|cotisations?|à partir de|par mois|/mois|par an|/an)\b", re.I)
        for ph in re.finditer(r"[^.!?\n]+[.!?]?", pt):
            t = ph.group(0)
            if prix.search(t) and mots_prix.search(t) and any(re.search(r"\b" + re.escape(mq) + r"\b", t, re.I) for mq in r["marques"]):
                out.append(_constat("haute", "maison", f"prix de la marque : « {' '.join(t.split())[:80]} »", _ligne(pt, ph.start()),
                                    "Aucun prix de la marque dans un article : renvoyer au devis."))
    return decaler(out, texte)

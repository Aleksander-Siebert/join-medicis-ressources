#!/usr/bin/env python3
"""liens.py : le maillage interne d'un article, contrôlé avant livraison.

Règles du pack (commun/regles.md, « Maillage interne ») :

  nombre        5 à 9 liens internes par article (réglage du site)
  FAQ           un seul lien par réponse
  doublons      aucune URL en double ; aucun lien vers la page elle-même
  ancre         reprend le H1 réel de la page cible, adapté à la phrase ;
                un mot-clé seul quand le H1 est plus précis est une ancre
                générique. --verifier-h1 lit le H1 en ligne ; sans lecture,
                « non vérifié », jamais une supposition
  insertion     dans une phrase existante : plus de la moitié des liens en
                fin de paragraphe est signalée
  formules      « la page X détaille / présente / explique », « notre
                article », « retrouvez plus d'informations » : interdites ;
                deux phrases de lien sur le même modèle : signalées
  domaines      domaines_liens et liens_externes du fichier de site
                (ex. un site qui ne lie que ses propres domaines)
  refonte       --ancien : chaque URL de l'ancien article est gardée ;
                un lien sans URL est retiré et signalé ; « (lien) » listé

Le rapport liste chaque lien : ancre, URL, H1 vérifié (ou « non vérifié »)
et phrase d'insertion.

Codes de sortie : 0 rien à revoir · 2 à revoir · 1 erreur d'utilisation.

Exemples :
  python3 liens.py article.md --site joinmedicis.com
  python3 liens.py article.md --domaine joinmedicis.com --verifier-h1
  python3 liens.py nouveau.md --ancien ancien.md --h1 h1.json --json
"""

import argparse
import html
import json
import re
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

ICI = Path(__file__).resolve().parent
for _c in (ICI, ICI.parent / "commun", ICI.parents[2] / "commun"):
    if (_c / "texte_fr.py").exists():
        sys.path.insert(0, str(_c))
        break
import profils  # noqa: E402
import texte_fr as tf  # noqa: E402

UA = "Mozilla/5.0 (compatible; JoinMedicis-liens/1.0; +https://joinmedicis.com)"
# « [ancre]((lien)) » ou « [ancre](lien) » : URL inconnue, à compléter.
LIEN = re.compile(r"(?<!!)\[([^\]]*)\]\((\(lien\)|[^)\s]*)(?:\s+\"[^\"]*\")?\)")
FORMULES = [
    (r"\bla page\b[^.!?\n]{0,90}?\b(?:d[ée]taille|pr[ée]sente|explique)\b", "« la page … détaille / présente / explique »"),
    (r"\bnotre (?:article|guide|page)\b", "« notre article »"),
    (r"\bretrouvez (?:plus |toutes les |davantage )?d'informations\b", "« retrouvez plus d'informations »"),
    (r"\b(?:consultez|lisez|d[ée]couvrez|voir) (?:notre|nos|cet|cette) (?:article|guide|page)s?\b", "lien annoncé"),
    (r"\bcomme (?:expliqu[ée]|vu|d[ée]taill[ée]|indiqu[ée]) dans\b", "lien annoncé"),
    (r"\b(?:pour en savoir plus|en savoir plus|lire aussi|à lire aussi)\b", "lien annoncé"),
]
ANCRE_VIDE = re.compile(r"^(?:ici|cliquez ici|ce lien|cet article|en savoir plus|lire la suite|plus d'infos?|lien)$", re.I)
FAQ = re.compile(r"^#{2,3}\s*(?:questions? (?:fr[ée]quentes?|courantes?)|faq|vos questions)\b", re.I)


def norm(url, domaine=""):
    """URL comparable : sans protocole, www, fragment, requête ni barre finale."""
    u = url.strip()
    if not u:
        return ""
    parts = urlsplit(u if "://" in u else "https://" + (domaine or "site") + ("" if u.startswith("/") else "/") + u)
    hote = parts.netloc.lower().removeprefix("www.")
    chemin = parts.path.rstrip("/") or "/"
    return f"{hote}{chemin}"


def est_interne(url, domaines):
    if url.startswith("/") or url.startswith("#"):
        return True
    hote = urlsplit(url).netloc.lower().removeprefix("www.")
    return any(hote == d or hote.endswith("." + d) for d in domaines)


def paragraphes(corps):
    """(numéro de ligne, texte, section) des paragraphes, titres à part."""
    out, buf, debut, section, dans_code = [], [], 0, "", False
    for n, ligne in enumerate(corps.splitlines() + [""], 1):
        if ligne.strip().startswith("```"):
            dans_code = not dans_code
            continue
        if dans_code:
            continue
        titre = re.match(r"^#{1,6}\s", ligne)
        if not ligne.strip() or titre:
            if buf:
                out.append((debut, "\n".join(buf), section))
                buf = []
            if titre:
                section = ligne.strip()
            continue
        if not buf:
            debut = n
        buf.append(ligne)
    return out


def lire_h1(url, domaine="", timeout=15):
    """H1 réel de la page, lu en ligne. None si la page n'a pas pu être lue."""
    cible = url if "://" in url else f"https://{domaine}{url if url.startswith('/') else '/' + url}"
    try:
        req = urllib.request.Request(cible, headers={"User-Agent": UA, "Accept-Language": "fr"})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            page = r.read(600_000).decode("utf-8", "replace")
    except Exception:  # noqa: BLE001 : toute erreur réseau = page non lue
        return None
    m = re.search(r"<h1\b[^>]*>(.*?)</h1>", page, re.S | re.I)
    if not m:
        return None
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", m.group(1))).split()) or None


def ancre_generique(ancre, h1):
    """Vrai si l'ancre est un mot-clé seul alors que le H1 est plus précis.
    Une ancre qui reprend toute la tête du H1 (avant « : », hors parenthèses) n'est
    pas générique : « mutuelle expatrié » pour « Mutuelle expatrié : compléter la
    CFE », « installer un Skill sur votre IA » pour « Comment installer un Skill sur
    votre IA (Claude, ChatGPT, Gemini, Mistral) »."""
    ta, th = set(tf.termes(ancre)), set(tf.termes(h1))
    if not th:
        return False
    if not ta:
        return True
    tete = set(tf.termes(re.sub(r"\([^)]*\)", " ", h1).split(":", 1)[0]))
    if len(tete) >= 2 and tete <= ta:
        return False
    commun = len(ta & th) / len(th)
    return (len(ta) <= 2 and len(th) >= 4 and commun < 0.6) or commun < 0.34


def modele(phrase, ancre):
    """Squelette d'une phrase de lien : deux premiers mots et mot qui précède le lien."""
    mots = re.findall(r"[\wÀ-ÿ'’]+", phrase.lower())
    i = phrase.find(ancre)
    avant = re.findall(r"[\wÀ-ÿ'’]+", phrase[:i].lower()) if i > 0 else []
    return (tuple(mots[:2]), avant[-1] if avant else "")


def analyser(texte, reglages=None, ancien=None, h1=None, verifier_h1=False, url_page="", domaine=""):
    r = profils.defauts()
    r.update(reglages or {})
    domaine = domaine or r.get("domaine", "")
    domaines = [d for d in ([domaine] + list(r.get("domaines_liens") or [])) if d]
    corps, meta_bloc = tf.separer_meta(texte)
    slug = tf.lire_meta(meta_bloc).get("slug", "")
    soi = {norm(x, domaine) for x in (url_page, slug) if x}
    h1 = dict(h1) if isinstance(h1, dict) else {}
    constats, liens = [], []

    def c(gravite, quoi, ligne=None, conseil=""):
        constats.append({"gravite": gravite, "famille": "liens", "constat": quoi, "ligne": ligne, "conseil": conseil})

    decal = tf.decalage(texte)  # lignes de l'en-tête YAML : les numéros renvoient au fichier
    for n, para, section in paragraphes(corps):
        n += decal
        dans_faq = bool(FAQ.match(section))
        texte_para = re.sub(LIEN, lambda m: m.group(1), para)
        nb_para = 0
        for m in LIEN.finditer(para):
            ancre, url = m.group(1).strip(), m.group(2).strip()
            if url.lower() in ("lien", "(lien)"):
                url = "(lien)"
            debut_visible = len(re.sub(LIEN, lambda x: x.group(1), para[:m.start()]))
            fin_visible = debut_visible + len(ancre)
            reste = texte_para[fin_visible:].strip()
            en_fin = len(re.findall(r"[\wÀ-ÿ]+", reste)) <= 2
            phrase = tf.phrases(texte_para[:fin_visible] + texte_para[fin_visible:])
            phrase_lien = next((p for p in tf.phrases(texte_para) if ancre and ancre in p), texte_para[:160])
            interne = (url == "" or url == "(lien)" or est_interne(url, domaines or ["__aucun__"]))
            item = {"ligne": n, "ancre": ancre, "url": url, "interne": interne, "fin_de_paragraphe": en_fin,
                    "faq": dans_faq, "phrase": " ".join(phrase_lien.split()), "h1": None, "h1_verifie": False}
            liens.append(item)
            nb_para += 1 if interne else 0
            del phrase
        if dans_faq and nb_para > 1:
            c("moyenne", f"{nb_para} liens dans une même réponse de FAQ (un seul attendu)", n)

    internes = [x for x in liens if x["interne"]]
    lo, hi = r.get("liens_internes") or (5, 9)
    if not lo <= len(internes) <= hi:
        c("moyenne", f"{len(internes)} lien(s) interne(s), attendu {lo} à {hi}", None,
          "Ajouter des liens utiles au lecteur, ou retirer les moins utiles.")

    vus = {}
    for x in liens:
        if x["url"] in ("", "(lien)"):
            if x["url"] == "":
                c("haute", f"lien sans URL : « {x['ancre']} »", x["ligne"], "Le retirer et le dire, ou écrire « (lien) » à compléter.")
            continue
        k = norm(x["url"], domaine)
        if k in soi:
            c("haute", f"lien vers la page elle-même : {x['url']}", x["ligne"])
        if not x["interne"]:
            pass  # une source citée plusieurs fois (après chaque chiffre) n'est pas un doublon de maillage
        elif k in vus:
            c("moyenne", f"URL en double : {x['url']} (déjà l.{vus[k]})", x["ligne"], "Fusionner les deux liens en un seul.")
        else:
            vus[k] = x["ligne"]
        if ANCRE_VIDE.match(x["ancre"]):
            c("moyenne", f"ancre vide : « {x['ancre']} »", x["ligne"], "L'ancre reprend le H1 de la page cible.")
        if not x["interne"] and r.get("liens_externes") == "non":
            c("haute", f"lien externe interdit sur ce site : {x['url']}", x["ligne"],
              "Ne lier que les domaines autorisés : " + (", ".join(domaines) or "le site lui-même") + ".")

    # Position : plus de la moitié des liens en fin de paragraphe.
    if len(internes) >= 2:
        fin = [x for x in internes if x["fin_de_paragraphe"]]
        if len(fin) * 2 > len(internes):
            c("moyenne", f"{len(fin)} lien(s) sur {len(internes)} en fin de paragraphe",
              fin[0]["ligne"], "Intégrer l'ancre dans une phrase existante, au début ou au milieu.")

    # Formules interdites.
    propre = tf.prose(corps, titres=False)
    for rx, nom in FORMULES:
        for m in re.finditer(rx, propre, re.I):
            c("moyenne", f"formule de lien interdite {nom} : « {' '.join(m.group(0).split())[:70]} »",
              tf._ligne(propre, m.start()) + decal,
              "Intégrer l'ancre dans la phrase, sans l'annoncer.")

    # Même modèle de phrase d'un lien à l'autre.
    modeles = {}
    for x in internes:
        if not x["url"]:
            continue
        mod = modele(x["phrase"], x["ancre"])
        if mod in modeles and mod != ((), ""):
            c("basse", f"phrases de lien sur le même modèle (l.{modeles[mod]} et l.{x['ligne']})", x["ligne"],
              "Changer la tournure d'un lien à l'autre.")
        else:
            modeles[mod] = x["ligne"]

    # Ancres face au H1 réel de la page cible.
    for x in internes:
        if not x["url"] or x["url"] == "(lien)":
            continue
        titre = h1.get(x["url"]) or h1.get(norm(x["url"], domaine))
        if titre is None and verifier_h1:
            titre = lire_h1(x["url"], domaine)
        if titre:
            x["h1"], x["h1_verifie"] = titre, True
            if ancre_generique(x["ancre"], titre):
                c("moyenne", f"ancre générique « {x['ancre']} » : le H1 de la page est « {titre} »", x["ligne"],
                  "Reprendre le H1, adapté à la grammaire de la phrase.")
        elif len(re.findall(r"[\wÀ-ÿ]+", x["ancre"])) <= 1:
            c("basse", f"ancre d'un seul mot « {x['ancre']} » (H1 non vérifié)", x["ligne"],
              "Lire le H1 de la page cible (--verifier-h1) et le reprendre.")

    # Refonte : chaque URL de l'ancien article est gardée.
    perdues, trous = [], [x for x in liens if x["url"] == "(lien)"]
    if ancien is not None:
        corps_ancien, _ = tf.separer_meta(ancien)
        anciennes = {norm(m.group(2), domaine): m.group(2) for m in LIEN.finditer(corps_ancien) if m.group(2).strip()}
        nouvelles = {norm(x["url"], domaine) for x in liens if x["url"]}
        perdues = [u for k, u in anciennes.items() if k not in nouvelles]
        for u in perdues:
            c("haute", f"URL de l'ancien article perdue : {u}", None, "En refonte, garder toutes les URL et améliorer leurs ancres.")
    for x in trous:
        c("info", f"« (lien) » à compléter : « {x['ancre']} »", x["ligne"])

    ordre = {"haute": 0, "moyenne": 1, "basse": 2, "info": 3}
    constats.sort(key=lambda z: (ordre[z["gravite"]], z["ligne"] or 0))
    a_revoir = any(z["gravite"] in ("haute", "moyenne") for z in constats)
    return {"liens": liens, "internes": len(internes), "constats": constats, "urls_perdues": perdues,
            "verdict": "À REVOIR" if a_revoir else "OK"}


def afficher(res):
    out = [f"MAILLAGE DE L'ARTICLE · {res['internes']} lien(s) interne(s) · {len(res['liens'])} lien(s) en tout"]
    internes = [x for x in res["liens"] if x["interne"]]
    externes = [x for x in res["liens"] if not x["interne"]]
    if internes:
        out += ["", "LIENS INTERNES (ancre · URL · H1 de la cible · phrase)"]
        for x in internes:
            h1 = f"« {x['h1']} »" if x["h1_verifie"] else "non vérifié"
            out.append(f"  l.{x['ligne']:<4} « {x['ancre']} » → {x['url'] or '(sans URL)'} · H1 {h1}")
            out.append(f"         {x['phrase'][:150]}")
    if externes:
        out += ["", f"LIENS EXTERNES : {len(externes)} (sources et outils cités)"]
    for g in ("haute", "moyenne", "basse", "info"):
        lot = [z for z in res["constats"] if z["gravite"] == g]
        if lot:
            out += ["", g.upper()]
            for z in lot:
                ou = f"l.{z['ligne']} " if z["ligne"] else ""
                out.append(f"  {ou}{z['constat']}" + (f"\n      → {z['conseil']}" if z["conseil"] else ""))
    out += ["", f"VERDICT : {res['verdict']}"]
    return "\n".join(out)


def main():
    p = argparse.ArgumentParser(description="Maillage interne d'un article : nombre, ancres, insertion, doublons.")
    p.add_argument("fichier")
    p.add_argument("--site", help="domaine ou fichier de site (réglages des contrôles)")
    p.add_argument("--domaine", default="", help="domaine du site, si aucun fichier de site")
    p.add_argument("--url", default="", help="URL de la page elle-même (lien vers soi interdit)")
    p.add_argument("--ancien", help="ancien article (refonte) : toutes ses URL doivent rester")
    p.add_argument("--h1", help="JSON {url: H1} déjà relevés")
    p.add_argument("--verifier-h1", action="store_true", help="lire en ligne le H1 de chaque page cible")
    p.add_argument("--json", action="store_true")
    a = p.parse_args()
    try:
        texte = Path(a.fichier).read_text(encoding="utf-8")
        ancien = Path(a.ancien).read_text(encoding="utf-8") if a.ancien else None
        h1 = json.loads(Path(a.h1).read_text(encoding="utf-8")) if a.h1 else None
    except (OSError, json.JSONDecodeError) as e:
        print(f"Erreur : {e}", file=sys.stderr)
        return 1
    reglages, _ = profils.charger(a.site)
    res = analyser(texte, reglages, ancien, h1, a.verifier_h1, a.url, a.domaine)
    print(json.dumps(res, ensure_ascii=False, indent=2) if a.json else afficher(res))
    return 0 if res["verdict"] == "OK" else 2


if __name__ == "__main__":
    sys.exit(main())

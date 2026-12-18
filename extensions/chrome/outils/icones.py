#!/usr/bin/env python3
"""Dessine les icônes de l'extension (carré vert Join Médicis, flèche de téléchargement vers un plateau).

python3 outils/icones.py (Pillow requis)  → icones/icone-{16,32,48,128}.png

L'icône 128 suit la règle du Chrome Web Store : dessin de 96 × 96 et 16 pixels
transparents de chaque côté (developer.chrome.com/docs/webstore/images, lu le
18 décembre 2026). Les petites tailles (barre d'outils) occupent tout le carré.
"""
from pathlib import Path
from PIL import Image, ImageDraw

ICI = Path(__file__).resolve().parent.parent
VERT, BLANC = (14, 63, 45, 255), (255, 255, 255, 255)


def dessiner(taille: int) -> Image.Image:
    s = 8  # suréchantillonnage
    n = taille * s
    img = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, n - 1, n - 1], radius=int(n * 0.22), fill=VERT)
    e = max(int(n * 0.085), s)  # épaisseur des traits
    cx = n // 2
    # Flèche : tige et pointe.
    d.rectangle([cx - e // 2, int(n * 0.2), cx + e // 2, int(n * 0.56)], fill=BLANC)
    d.polygon([(int(n * 0.31), int(n * 0.47)), (int(n * 0.69), int(n * 0.47)), (cx, int(n * 0.66))], fill=BLANC)
    # Plateau.
    y = int(n * 0.76)
    d.rectangle([int(n * 0.24), y - e // 2, int(n * 0.76), y + e // 2], fill=BLANC)
    d.rectangle([int(n * 0.24), int(n * 0.62), int(n * 0.24) + e, y], fill=BLANC)
    d.rectangle([int(n * 0.76) - e, int(n * 0.62), int(n * 0.76), y], fill=BLANC)
    return img.resize((taille, taille), Image.LANCZOS)


def icone_store() -> Image.Image:
    img = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    img.paste(dessiner(96), (16, 16))
    return img


if __name__ == "__main__":
    for t in (16, 32, 48):
        dessiner(t).save(ICI / "icones" / f"icone-{t}.png")
    icone_store().save(ICI / "icones" / "icone-128.png")
    print("icônes écrites dans icones/")

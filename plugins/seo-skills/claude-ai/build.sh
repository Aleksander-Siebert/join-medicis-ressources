#!/usr/bin/env bash
# Construit le ZIP « tout-en-un » importable sur claude.ai (Personnaliser → Skills) :
# un seul SKILL.md (l'aiguilleur de ce dossier), les modules dans modules/<nom>/
# (leur SKILL.md renommé <nom>.md), les modèles dans templates/, la licence.
# claude.ai refuse un ZIP avec plusieurs SKILL.md ou un manifeste de plugin.
#
# Usage : <pack>/claude-ai/build.sh <chemin du zip à écrire>
#         SITES_PRIVES=<dossier> <pack>/claude-ai/build.sh <zip privé>
# Les fichiers de site du pack (sites/*.md) vont dans sites/. SITES_PRIVES ajoute
# des fichiers de site clients, qui ne sont jamais dans le dépôt : le ZIP obtenu
# est privé et ne se publie pas.
set -euo pipefail

OUT="$(realpath -m "${1:?Chemin du ZIP à écrire}")"
PACK="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
NAME="$(basename "$PACK")"
ROOT="$TMP/$NAME"

mkdir -p "$ROOT/modules" "$ROOT/templates"
cp "$PACK/claude-ai/SKILL.md" "$ROOT/SKILL.md"
cp "$PACK/LICENSE" "$PACK/CREDITS.md" "$ROOT/"
cp "$PACK"/templates/*.md "$ROOT/templates/"
if compgen -G "$PACK/sites/*.md" >/dev/null; then
  mkdir -p "$ROOT/sites"
  cp "$PACK"/sites/*.md "$ROOT/sites/"
fi
if [ -n "${SITES_PRIVES:-}" ]; then
  compgen -G "$SITES_PRIVES/*.md" >/dev/null || { echo "Erreur : aucun .md dans $SITES_PRIVES" >&2; exit 1; }
  mkdir -p "$ROOT/sites"
  cp "$SITES_PRIVES"/*.md "$ROOT/sites/"
  echo "Fichiers de site privés ajoutés : ZIP à ne pas publier."
fi
for dir in "$PACK"/skills/*/; do
  name="$(basename "$dir")"
  cp -r "$dir" "$ROOT/modules/$name"
  mv "$ROOT/modules/$name/SKILL.md" "$ROOT/modules/$name/$name.md"
done
find "$ROOT" \( -name '__pycache__' -o -name '.DS_Store' \) -prune -exec rm -rf {} +

# Le socle commun/ est copié dans chaque Skill (pour l'installation Skill par Skill).
# Dans le ZIP du pack, une seule copie à la racine suffit : les scripts la cherchent
# aussi deux dossiers plus haut. claude.ai refuse un ZIP de plus de 200 fichiers.
premier=""
for c in "$ROOT"/modules/*/commun; do
  [ -d "$c" ] || continue
  if [ -z "$premier" ]; then premier="$c"; continue; fi
  diff -rq "$premier" "$c" >/dev/null || { echo "Erreur : $c diffère de $premier (lancer outils/propager.py)" >&2; exit 1; }
done
if [ -n "$premier" ]; then
  mv "$premier" "$ROOT/commun"
  rm -rf "$ROOT"/modules/*/commun
fi

fichiers="$(find "$ROOT" -type f | wc -l)"
[ "$fichiers" -le 200 ] || { echo "Erreur : $fichiers fichiers dans le ZIP (200 au plus sur claude.ai)" >&2; exit 1; }

count="$(find "$ROOT" -name SKILL.md | wc -l)"
[ "$count" -eq 1 ] || { echo "Erreur : $count SKILL.md dans le ZIP (1 attendu)" >&2; exit 1; }
[ -z "$(find "$ROOT" -path '*.claude-plugin*')" ] || { echo "Erreur : manifeste de plugin dans le ZIP" >&2; exit 1; }

rm -f "$OUT"
(cd "$TMP" && zip -qrX "$OUT" "$NAME")
echo "ZIP claude.ai : $OUT"

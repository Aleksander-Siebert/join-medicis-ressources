// Installation d'un Skill dans Claude Code (et l'onglet « Code » de Claude
// Desktop) : pas de page d'import, le Skill va dans ~/.claude/skills/<nom>/,
// le dossier des Skills de tous les projets (documentation Claude Code, lue
// le 19 décembre 2026). Le panneau télécharge le ZIP, puis donne une
// commande à coller dans le terminal, ou une demande à coller dans Claude Code.

import { t } from "./langue.js";

/** Nom du ZIP téléchargé : le commit le rend reconnaissable dans Téléchargements. */
export function nomFichier(nom, sha) {
  return `${nom}-${sha.slice(0, 7)}.zip`;
}

/** « windows » ou « unix » (macOS, Linux), d'après la plateforme du navigateur. */
export function systeme(plateforme = globalThis.navigator?.userAgentData?.platform || globalThis.navigator?.platform || "") {
  return /win/i.test(plateforme) ? "windows" : "unix";
}

/**
 * Commande qui remplace ~/.claude/skills/<nom>/ par le contenu du ZIP le plus
 * récent du dossier Téléchargements (Chrome ajoute « (1) » au nom d'un
 * fichier déjà présent : le motif le retrouve). Rien n'est effacé si le ZIP
 * est introuvable.
 * @param {{nom: string, sha: string, systeme: "unix"|"windows"}} p `nom` déjà validé (a-z, 0-9, tirets)
 */
export function commande({ nom, sha, systeme: os }) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(nom)) throw new Error(`Nom de Skill invalide : ${nom}`);
  const motif = `${nom}-${sha.slice(0, 7)}*.zip`;
  if (os === "windows") {
    return `$f = Get-ChildItem "$HOME\\Downloads\\${motif}" | Sort-Object LastWriteTime | Select-Object -Last 1; `
      + `if ($f) { Remove-Item -Recurse -Force "$HOME\\.claude\\skills\\${nom}" -ErrorAction SilentlyContinue; `
      + `Expand-Archive -Force -Path $f.FullName -DestinationPath "$HOME\\.claude\\skills"; "${t("cc.ok")} $HOME\\.claude\\skills\\${nom}" } `
      + `else { "${t("cc.introuvable")} $HOME\\Downloads" }`;
  }
  return `f="$(ls -t ~/Downloads/${motif} 2>/dev/null | head -n 1)"; `
    + `[ -f "$f" ] && rm -rf ~/.claude/skills/${nom} && mkdir -p ~/.claude/skills && unzip -q "$f" -d ~/.claude/skills/ `
    + `&& echo "${t("cc.ok")} ~/.claude/skills/${nom}" || echo "${t("cc.introuvable")} ~/Downloads"`;
}

/** Demande à coller dans Claude Code, qui fait l'installation lui-même. */
export function demande({ nom, sha, source }) {
  return t("cc.demande", nom, `${nom}-${sha.slice(0, 7)}*.zip`, source, sha.slice(0, 7));
}

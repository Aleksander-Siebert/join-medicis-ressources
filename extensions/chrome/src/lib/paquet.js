// Assemble un Skill prêt à importer : télécharge ses fichiers à un commit
// figé, contrôle, scanne, puis construit le ZIP (dossier du Skill en tête,
// nommé comme le champ name, ce qu'exigent Claude, Gemini et ChatGPT).

import { lireFrontmatter, remplacerNom } from "./frontmatter.js";
import { scanner, verdict } from "./scanner.js";
import { valider } from "./valider.js";
import { creerZip, sha256 } from "./zip.js";

// Jamais dans un paquet : métadonnées de dépôt et manifeste de plugin
// (claude.ai refuse le manifeste de plugin).
const EXCLUS = [/(^|\/)\.git\//, /(^|\/)\.github\//, /(^|\/)\.claude-plugin\//, /(^|\/)\.DS_Store$/, /(^|\/)__pycache__\//];
export const PLAFOND = { fichiers: 600, octets: 150 * 1024 * 1024 };

/**
 * @param {object} p
 * @param {ReturnType<import("./github.js").creerGitHub>} p.github
 * @param {{owner: string, repo: string}} p.adresse
 * @param {string} p.sha commit figé
 * @param {ReturnType<import("./decouvrir.js").decouvrir>[number]} p.skill
 * @param {(fait: number, total: number) => void} [p.progression]
 */
export async function preparer({ github, adresse, sha, skill, progression = () => {} }) {
  const prefixe = skill.dossier ? `${skill.dossier}/` : "";
  const aPrendre = skill.fichiers.filter((f) => !EXCLUS.some((rx) => rx.test(f.path.slice(prefixe.length))));
  const ecartes = skill.fichiers.length - aPrendre.length;
  const octetsPrevus = aPrendre.reduce((s, f) => s + (f.size || 0), 0);
  if (aPrendre.length > PLAFOND.fichiers || octetsPrevus > PLAFOND.octets) {
    return {
      ok: false,
      raison: `Ce dossier compte ${aPrendre.length} fichiers (${Math.round(octetsPrevus / 1024 / 1024)} Mo) : trop pour un Skill. Ouvre le dossier du Skill lui-même.`,
    };
  }

  const fichiers = [];
  let fait = 0;
  for (const f of aPrendre) {
    const octets = await github.fichier(adresse.owner, adresse.repo, sha, f.path);
    fichiers.push({ chemin: f.path.slice(prefixe.length), octets });
    fait += 1;
    progression(fait, aPrendre.length);
  }

  const skillMd = fichiers.find((f) => f.chemin.toLowerCase() === "skill.md");
  const texteSkill = new TextDecoder().decode(skillMd.octets);
  const frontmatter = lireFrontmatter(texteSkill);
  const dossierNom = skill.dossier ? skill.dossier.slice(skill.dossier.lastIndexOf("/") + 1) : adresse.repo;
  const controle = valider({
    frontmatter,
    dossier: dossierNom,
    fichiers: skill.fichiers,
    imbriques: skill.imbriques,
    liens: skill.liens,
    racine: skill.dossier,
    routeur: skill.routeur,
  });
  const scan = scanner(fichiers);

  let zip = null;
  let empreinte = null;
  const bloque = controle.constats.some((c) => c.niveau === "bloquant");
  const texteFinal = controle.renommerDansSkillMd && controle.nomFinal ? remplacerNom(texteSkill, controle.nomFinal) : texteSkill;
  if (!bloque) {
    const nom = controle.nomFinal;
    const contenu = fichiers.map((f) => {
      if (f === skillMd) {
        const texte = texteFinal;
        // Le fichier garde son nom canonique : SKILL.md.
        return { chemin: `${nom}/SKILL.md`, octets: new TextEncoder().encode(texte) };
      }
      return { chemin: `${nom}/${f.chemin}`, octets: f.octets };
    });
    contenu.sort((a, b) => (a.chemin.endsWith("/SKILL.md") ? -1 : b.chemin.endsWith("/SKILL.md") ? 1 : a.chemin.localeCompare(b.chemin)));
    zip = await creerZip(contenu);
    empreinte = await sha256(zip);
  }

  return {
    ok: !bloque,
    nom: controle.nomFinal,
    description: frontmatter.data.description || "",
    licence: frontmatter.data.license || null,
    outilsPreautorises: frontmatter.data["allowed-tools"] || null,
    controle,
    scan,
    verdict: verdict(scan),
    ecartes,
    zip,
    empreinte,
    texteSkill: texteFinal,
    paquet: {
      octets: zip ? zip.length : 0,
      fichiers: fichiers.length,
      scripts: scan.inventaire.scripts,
      scriptsReseau: scan.inventaire.scriptsReseau,
    },
  };
}

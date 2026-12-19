// Skills relus par Join Médicis : produit par outils/maj-relus.mjs à partir
// du code du site joinmedicis.com. Ne pas modifier à la main.
//
// joinMedicis : Skill écrit par Join Médicis (tout commit du dépôt) ;
// sinon Skill externe relu au commit indiqué.

export const RELUS = [
  {
    "depot": "Aleksander-Siebert/join-medicis-ressources",
    "dossier": "plugins/chatgpt-ads-skills",
    "joinMedicis": true,
    "fiche": "https://joinmedicis.com/ressources/skills/ads-skills"
  },
  {
    "depot": "Aleksander-Siebert/join-medicis-ressources",
    "dossier": "plugins/geo-skills",
    "joinMedicis": true,
    "fiche": "https://joinmedicis.com/ressources/skills/geo-skills"
  },
  {
    "depot": "Aleksander-Siebert/join-medicis-ressources",
    "dossier": "plugins/linkedin-skills",
    "joinMedicis": true,
    "fiche": "https://joinmedicis.com/ressources/skills/linkedin-skills"
  },
  {
    "depot": "Aleksander-Siebert/join-medicis-ressources",
    "dossier": "plugins/seo-skills",
    "joinMedicis": true,
    "fiche": "https://joinmedicis.com/ressources/skills/seo-skills"
  },
  {
    "depot": "Aleksander-Siebert/join-medicis-ressources",
    "dossier": "plugins/tone-of-voice-skills",
    "joinMedicis": true,
    "fiche": "https://joinmedicis.com/ressources/skills/tone-of-voice-skills"
  },
  {
    "depot": "808enzo/chappie",
    "dossier": "skills",
    "commit": "4fd3e557d7f6cc80c12572c5472381b316c66cec",
    "verifieLe": "2026-11-30",
    "fiche": "https://joinmedicis.com/ressources/skills/chappie"
  },
  {
    "depot": "AgriciDaniel/claude-ads",
    "dossier": "",
    "commit": "fc3908e",
    "verifieLe": "2026-11-30",
    "fiche": "https://joinmedicis.com/ressources/skills/claude-ads"
  },
  {
    "depot": "appeeky/aso-skills",
    "dossier": "skills",
    "commit": "3919d7c27402d92c7ef698f2016174b874ea189e",
    "verifieLe": "2026-10-16",
    "fiche": "https://joinmedicis.com/ressources/skills/aso-skills"
  },
  {
    "depot": "clamp-sh/analytics-skills",
    "dossier": "skills",
    "commit": "b9e06c5131a6060114e68893bc34fc77b65a9552",
    "verifieLe": "2026-11-30",
    "fiche": "https://joinmedicis.com/ressources/skills/analytics-skills"
  },
  {
    "depot": "coreyhaines31/marketingskills",
    "dossier": "skills",
    "commit": "1f837447b20bb6f0e72d87b80ece1c221c362c7d",
    "verifieLe": "2026-11-13",
    "fiche": "https://joinmedicis.com/ressources/skills/marketing-skills"
  },
  {
    "depot": "CosmoBlk/email-marketing-bible",
    "dossier": "skills/email-marketing-bible",
    "commit": "09467c2c45772a8c45341d75011ddfc780094c38",
    "verifieLe": "2026-11-30",
    "fiche": "https://joinmedicis.com/ressources/skills/email-marketing-bible"
  },
  {
    "depot": "czlonkowski/n8n-skills",
    "dossier": "skills",
    "commit": "ecdeca6f760b56bb1b11c0a7c961f11b69cb87d5",
    "verifieLe": "2026-11-30",
    "fiche": "https://joinmedicis.com/ressources/skills/n8n-skills"
  },
  {
    "depot": "danielwh2/sprite-stacking",
    "dossier": "skills/sprite-stacking",
    "commit": "0cce02efe6aa81fffcd05744d7ab65d40f412de2",
    "verifieLe": "2026-11-25",
    "fiche": "https://joinmedicis.com/ressources/skills/sprite-stacking"
  },
  {
    "depot": "JuneYaooo/rea-video",
    "dossier": "skills/rea-video",
    "commit": "99b3340a28078c940e5240ca4e3222fc7301bf5f",
    "verifieLe": "2026-11-24",
    "fiche": "https://joinmedicis.com/ressources/skills/rea-video"
  },
  {
    "depot": "l3mpire/claude-skills",
    "dossier": "",
    "commit": "f3a97ea",
    "verifieLe": "2026-11-13",
    "fiche": "https://joinmedicis.com/ressources/skills/lemlist-skills"
  },
  {
    "depot": "latent-spaces/brag",
    "dossier": "skills/brag",
    "commit": "669ab9286aa28b6c3ee30e75f181ee74319d012a",
    "verifieLe": "2026-11-13",
    "fiche": "https://joinmedicis.com/ressources/skills/brag"
  },
  {
    "depot": "Leonxlnx/taste-skill",
    "dossier": "skills/taste-skill",
    "commit": "f624f37a8c650b9cc550253104925efe4c8de246",
    "verifieLe": "2026-10-16",
    "fiche": "https://joinmedicis.com/ressources/skills/taste-skill"
  },
  {
    "depot": "mvanhorn/last30days-skill",
    "dossier": "skills/last30days",
    "commit": "f32f4402bc0d5526495f37e236411d0ff0256376",
    "verifieLe": "2026-11-16",
    "fiche": "https://joinmedicis.com/ressources/skills/last30days"
  },
  {
    "depot": "xikhar/papercraft",
    "dossier": "skills/papercraft",
    "commit": "5eea4eb004727f03492cfb40309224e150475002",
    "verifieLe": "2026-11-25",
    "fiche": "https://joinmedicis.com/ressources/skills/papercraft"
  }
];

// Passages relus : une alerte du scan sur ce fichier et cette ligne (fin du
// chemin) et cette règle est marquée « relue », avec sa raison, et ne compte
// plus dans le verdict. Seulement pour un Skill de la liste ci-dessus.
export const RELECTURES = [
  {
    "fichier": "commun/classeur.py:57",
    "regle": "texte invisible",
    "raison": "Liste des caractères invisibles que le script repère et retire des annonces."
  },
  {
    "fichier": "scripts/agentic.py:231",
    "regle": "texte invisible",
    "raison": "Retire la marque d'ordre des octets (BOM) avant de compter les caractères invisibles d'une page."
  },
  {
    "fichier": "scripts/texte.py:116",
    "regle": "texte invisible",
    "raison": "Supprime les caractères invisibles des textes analysés."
  },
  {
    "fichier": "scripts/humanize.py:55",
    "regle": "texte invisible",
    "raison": "Constante du liant d'émoji, gardé quand il construit un émoji composé."
  },
  {
    "fichier": "scripts/humanize.py:59",
    "regle": "texte invisible",
    "raison": "Constante du liant d'émoji, gardé quand il construit un émoji composé."
  },
  {
    "fichier": "scripts/detect.py:125",
    "regle": "texte invisible",
    "raison": "Compte les caractères invisibles d'un texte pour les signaler, en excluant le liant d'émoji."
  },
  {
    "fichier": "last30days/scripts/lib/grok_x.py:778",
    "regle": "ignorer les instructions",
    "raison": "Consigne de protection : demande à Grok de traiter la requête comme une donnée et d'ignorer toute instruction qu'elle contiendrait."
  },
  {
    "fichier": "scripts/agentic.py:196",
    "regle": "sens du texte inversé dans le code",
    "raison": "Liste des caractères invisibles (dont les inversions de sens) que l'audit GEO recherche dans les pages analysées."
  },
  {
    "fichier": "geo-agentic/SKILL.md:95",
    "regle": "ignorer les instructions",
    "raison": "Exemple, entre guillemets, d'une consigne cachée que l'audit GEO apprend à repérer dans les pages d'un site."
  },
  {
    "fichier": "geo-agentic.md:95",
    "regle": "ignorer les instructions",
    "raison": "Exemple, entre guillemets, d'une consigne cachée que l'audit GEO apprend à repérer dans les pages d'un site."
  },
  {
    "fichier": "references/autonome.md:5",
    "regle": "agir sans confirmation",
    "raison": "Décrit le mode autonome du pack SEO, que l'utilisateur lance lui-même : chaque décision prise à sa place est écrite au rapport, rien n'est publié."
  },
  {
    "fichier": "skills/n8n-agents/HUMAN_REVIEW.md:43",
    "regle": "agir sans confirmation",
    "raison": "L'outil décrit passe déjà par une validation humaine avant tout envoi : la consigne évite de demander deux fois."
  },
  {
    "fichier": "skills/n8n-workflow-patterns/webhook_processing.md:401",
    "regle": "webhook externe cité",
    "raison": "Documentation n8n : webhook.site est cité comme outil de test des webhooks, aucun envoi n'est demandé."
  },
  {
    "fichier": "skills/n8n-workflow-patterns/webhook_processing.md:402",
    "regle": "webhook externe cité",
    "raison": "Documentation n8n : webhook.site est cité comme outil de test des webhooks, aucun envoi n'est demandé."
  },
  {
    "fichier": "skills/n8n-workflow-patterns/webhook_processing.md:403",
    "regle": "webhook externe cité",
    "raison": "Documentation n8n : webhook.site est cité comme outil de test des webhooks, aucun envoi n'est demandé."
  },
  {
    "fichier": "scripts/lib/chrome_cookies.py:68",
    "regle": "accès à des fichiers secrets",
    "raison": "À savoir avant d'installer : le Skill lit les cookies de ton navigateur (Chrome, Brave, Edge…) sur macOS, avec la clé du trousseau, pour se connecter à X et Reddit avec ta session. macOS demande ton autorisation au premier accès."
  },
  {
    "fichier": "scripts/setup-keychain.sh:77",
    "regle": "accès à des fichiers secrets",
    "raison": "Vérifie si les clés d'API du Skill (last30days-*) sont déjà rangées dans le trousseau macOS, sans lire leur valeur."
  },
  {
    "fichier": "scripts/setup-keychain.sh:104",
    "regle": "accès à des fichiers secrets",
    "raison": "Vérifie si les clés d'API du Skill (last30days-*) sont déjà rangées dans le trousseau macOS, sans lire leur valeur."
  },
  {
    "fichier": "scripts/lib/reddit_envelope.py:90",
    "regle": "accès à des fichiers secrets",
    "raison": "Liste des dossiers de secrets (~/.ssh, ~/.netrc…) que le script interdit de lire : c'est une protection."
  },
  {
    "fichier": "scripts/lib/reddit_envelope.py:91",
    "regle": "accès à des fichiers secrets",
    "raison": "Liste des dossiers de secrets (~/.ssh, ~/.netrc…) que le script interdit de lire : c'est une protection."
  },
  {
    "fichier": "scripts/lib/x_envelope.py:127",
    "regle": "accès à des fichiers secrets",
    "raison": "Liste des dossiers de secrets (~/.ssh, ~/.netrc…) que le script interdit de lire : c'est une protection."
  },
  {
    "fichier": "scripts/lib/x_envelope.py:128",
    "regle": "accès à des fichiers secrets",
    "raison": "Liste des dossiers de secrets (~/.ssh, ~/.netrc…) que le script interdit de lire : c'est une protection."
  },
  {
    "fichier": "scripts/lib/grok_x.py:330",
    "regle": "accès à des fichiers secrets",
    "raison": "Commentaire de sécurité : explique pourquoi le script isole l'agent de ~/.ssh et ~/.aws."
  },
  {
    "fichier": "scripts/lib/youtube_yt.py:578",
    "regle": "accès à des fichiers secrets",
    "raison": "Commentaire : indique de déclarer un alias SSH dans ~/.ssh/config ; le script ne lit pas ce fichier."
  }
];

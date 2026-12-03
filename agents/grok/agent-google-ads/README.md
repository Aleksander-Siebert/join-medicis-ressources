# Agent Google Ads Grok Bot

Chaque lundi, fait le bilan de ton compte Google Ads, repère ce qui dérape, propose les mots-clés négatifs et de meilleures annonces, puis applique seulement ce que tu valides.

Page d'installation pas à pas : https://joinmedicis.com/ressources/agents/grok/agent-google-ads

> Statut : **en test**. Instructions et étapes vérifiées le 23 novembre 2026 sur la documentation de xAI et l'aide de Google.

## Ce qu'il fait

- Compare chaque lundi la semaine à la précédente, campagne par campagne : dépenses, conversions, coût par conversion.
- Signale ce qui dérape : dépenses sans conversion, coût par conversion trop haut, budget épuisé trop tôt.
- Lit les termes de recherche et propose les mots-clés négatifs et les nouveaux mots-clés.
- Propose des titres et des descriptions aux limites de Google Ads (30 et 90 caractères).
- Applique seulement les actions dont tu donnes le numéro.

## L'installer

1. Sur x.ai/bot, choisis **New Bot** (le bouton + en haut de la barre latérale), nomme-le « Agent Google Ads », puis **Create**. Sous le nom, clique sur **Add a label** (**Title** sur téléphone) et colle « Surveille et nettoie ton compte Google Ads ».
2. Envoie-lui en premier message le texte de [`premier-message.md`](premier-message.md). Un bot Grok n'a pas de champ d'instructions : ce message lui demande de garder le texte entier comme skill, et ses règles dans sa mémoire. Le texte seul est dans [`instructions.md`](instructions.md).
3. Dans **Connect apps** (barre latérale), ajoute Google Ads avec le compte Google qui y a accès.
4. Vérifie le fuseau horaire (**Settings**, **Bot**, **Timezone**), puis envoie ce message : le bot crée sa routine.

   > Chaque lundi à 8 h, lance le skill « Agent Google Ads » : fais le bilan de la semaine de mon compte Google Ads, puis nettoie les recherches.

5. Pose-lui ces trois questions, dans l'ordre :
   - « Montre-moi le skill Agent Google Ads en entier. » Il doit rendre le texte complet, jusqu'à la section Règles.
   - « Quelles routines as-tu ? » Le passage du lundi doit apparaître.
   - « Fais le bilan de la semaine. » Au premier passage, il te pose ses questions de départ, puis il rend le bilan.

## À lui demander

- « Fais le bilan de la semaine. »
- « Nettoie les recherches. »
- « Propose de nouvelles annonces pour la campagne Prospection. »

## Points de vigilance

- Les connecteurs Google Ads et Google Analytics de Grok Bot ont été annoncés sur X le 19 novembre 2026, mais la documentation de xAI ne les liste pas encore : vérifie qu'ils apparaissent dans Connect apps.
- Les conversions arrivent avec du retard : l'agent ne juge pas les 2 derniers jours.

## Sources

- Grok Bot : documentation de xAI, [bots](https://docs.x.ai/grok-bot/bots) et [skills et routines](https://docs.x.ai/grok-bot/skills-routines-and-automations), lue le 23 novembre 2026.
- Annonces responsives : limites des titres et descriptions : [aide Google](https://support.google.com/google-ads/answer/7684791), vérifiée le 23 novembre 2026.
- Délai des conversions : [aide Google](https://support.google.com/google-ads/answer/2544985), vérifiée le 23 novembre 2026.

## Corriger ou proposer une amélioration

Une consigne fausse, une étape qui a changé chez xAI ? Ouvre une issue ou une PR : voir [CONTRIBUTING.md](../../../CONTRIBUTING.md).

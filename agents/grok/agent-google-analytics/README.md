# Agent Google Analytics Grok Bot

Chaque lundi, te dit ce qui a changé dans ton Google Analytics 4 et quoi faire, répond à tes questions en français, analyse ton entonnoir et suit le trafic venu des IA.

Page d'installation pas à pas : https://joinmedicis.com/ressources/agents/grok/agent-google-analytics

> Statut : **en test**. Instructions et étapes vérifiées le 23 novembre 2026 sur la documentation de xAI et l'aide de Google.

## Ce qu'il fait

- Compare chaque lundi la semaine à la précédente et à l'an dernier : sessions, engagement, événements clés, par canal et par page.
- Ne signale que les écarts qui comptent, avec le chiffre avant et après.
- Répond à tes questions en français, avec la période et la définition de chaque métrique.
- Montre où les visiteurs décrochent entre l'arrivée et la conversion, et propose quoi tester.
- Suit le trafic venu des assistants IA, grâce au canal « AI Assistant » de GA4.

## L'installer

1. Sur x.ai/bot, choisis **New Bot** (le bouton + en haut de la barre latérale), nomme-le « Agent Google Analytics », puis **Create**. Sous le nom, clique sur **Add a label** (**Title** sur téléphone) et colle « Ce qui a changé dans ton GA4, et quoi faire ».
2. Envoie-lui en premier message le texte de [`premier-message.md`](premier-message.md). Un bot Grok n'a pas de champ d'instructions : ce message lui demande de garder le texte entier comme skill, et ses règles dans sa mémoire. Le texte seul est dans [`instructions.md`](instructions.md).
3. Dans **Connect apps** (barre latérale), ajoute Google Analytics avec le compte Google qui y a accès.
4. Vérifie le fuseau horaire (**Settings**, **Bot**, **Timezone**), puis envoie ce message : le bot crée sa routine.

   > Chaque lundi à 8 h, lance le skill « Agent Google Analytics » : fais le bilan de la semaine de mon Google Analytics.

5. Pose-lui ces trois questions, dans l'ordre :
   - « Montre-moi le skill Agent Google Analytics en entier. » Il doit rendre le texte complet, jusqu'à la section Règles.
   - « Quelles routines as-tu ? » Le passage du lundi doit apparaître.
   - « Fais le bilan de la semaine. » Au premier passage, il te pose ses questions de départ, puis il rend le bilan.

## À lui demander

- « Fais le bilan de la semaine. »
- « D'où viennent les inscrits de novembre ? »
- « Et le trafic des IA ? »

## Points de vigilance

- Les connecteurs Google Ads et Google Analytics de Grok Bot ont été annoncés sur X le 19 novembre 2026, mais la documentation de xAI ne les liste pas encore : vérifie qu'ils apparaissent dans Connect apps.
- GA4 traite ses données en 24 à 48 heures : l'agent ne juge pas les 2 derniers jours.

## Sources

- Grok Bot : documentation de xAI, [bots](https://docs.x.ai/grok-bot/bots) et [skills et routines](https://docs.x.ai/grok-bot/skills-routines-and-automations), lue le 23 novembre 2026.
- Délai de traitement des données GA4 : [aide Google](https://support.google.com/analytics/answer/11198161), vérifiée le 23 novembre 2026.
- Session engagée : [aide Google](https://support.google.com/analytics/answer/12195621), vérifiée le 23 novembre 2026.
- Groupe de canaux par défaut, dont « AI Assistant » : [aide Google](https://support.google.com/analytics/answer/9756891), vérifiée le 23 novembre 2026.

## Corriger ou proposer une amélioration

Une consigne fausse, une étape qui a changé chez xAI ? Ouvre une issue ou une PR : voir [CONTRIBUTING.md](../../../CONTRIBUTING.md).

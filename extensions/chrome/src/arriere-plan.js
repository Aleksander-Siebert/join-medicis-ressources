// Un clic sur l'icône ouvre le panneau latéral. Rien d'autre ne tourne en
// arrière-plan : pas de lecture des pages, pas d'envoi de données.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

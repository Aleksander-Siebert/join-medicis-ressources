// Un clic sur l'icône (ou le raccourci clavier) ouvre le panneau latéral.
// À la première installation, la page de présentation s'ouvre une fois. Rien
// d'autre ne tourne en arrière-plan : pas de lecture des pages, pas d'envoi
// de données.
import { PAGE_EXTENSION } from "./donnees/ia.js";

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === "install") chrome.tabs.create({ url: PAGE_EXTENSION }).catch(() => {});
});

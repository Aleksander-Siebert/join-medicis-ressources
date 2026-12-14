# site-context.md : exemple rempli

> **Exemple fictif.** Assurly et toutes ses données sont inventés pour montrer
> le format. Ne copie aucun chiffre de cet exemple dans un vrai article.

## État

- rempli : oui
- mis à jour le : 12 octobre 2026

---

## 1. Le site

- **Nom de l'entreprise :** Assurly
- **URL :** https://www.assurly.example
- **Ce qu'elle vend, en une phrase :** un courtier en assurance santé et prévoyance pour les indépendants et les TPE en France.
- **Chiffres publics vérifiables :** « 3 200 clients indépendants » (page /a-propos/, mise à jour en septembre 2026).
- **Langue(s) et pays visés :** français ; France métropolitaine et DROM.
- **CMS :** WordPress

## 2. Le secteur

- **YMYL ?** oui (santé et argent). Aucun tarif, délai, plafond ou condition de garantie sans source fournie : sinon, écrire que les conditions varient selon le contrat et proposer un devis.
- **Termes à employer correctement :** mutuelle, contrat responsable, prévoyance, indemnités journalières, délai de carence, franchise, tiers payant, Madelin (ancien dispositif fiscal, à manier avec la date).
- **Ce qu'il ne faut jamais affirmer :** qu'un contrat « couvre tout » ; un prix sans devis ; une obligation légale sans texte cité ; une économie d'impôt sans la règle fiscale datée.
- **Mentions obligatoires :** numéro ORIAS en pied de page de chaque article.

## 3. Les lecteurs

1. Indépendant qui se lance (freelance, artisan), 25-40 ans, découvre qu'il n'a plus la mutuelle de son ancien employeur. Mots : « mutuelle freelance », « pas cher », « obligatoire ? ».
2. Gérant de TPE de 3 à 10 salariés, doit mettre en place une mutuelle collective. Mots : « mutuelle entreprise obligatoire », « part employeur ».
3. Indépendant installé depuis 10 ans, inquiet d'un arrêt de travail. Mots : « prévoyance indépendant », « indemnités journalières ».

## 4. Les pages à pousser

| Page | URL | Pour quel persona |
|---|---|---|
| Mutuelle indépendant | /mutuelle-independant/ | 1 |
| Mutuelle entreprise | /mutuelle-entreprise/ | 2 |
| Prévoyance indépendant | /prevoyance-independant/ | 3 |
| Demande de devis | /devis/ | tous |

## 5. Le ton

- **Registre :** professionnel, clair et rassurant ; humain sans familiarité.
- **Tutoiement ou vouvoiement :** vouvoiement.
- **Style affirmatif :** oui. Voix active (« Vous recevez votre attestation sous 48 h », pas « Votre attestation sera envoyée »), aucun verbe modal d'hésitation.
- **Phrases qui nous ressemblent :** « Vous quittez votre CDI le 31 : voici ce qu'il faut régler avant le 1er. »
- **Phrases qui ne nous ressemblent pas :** « Il pourrait être judicieux d'envisager une couverture adaptée. »

## 6. Les règles maison

- **Règles d'entité :** « à Assurly », jamais « chez Assurly ».
- **Remplacements obligatoires :** « mutuelle santé » plutôt que « complémentaire santé » dans les titres (mot du lecteur).
- **Mots interdits en plus de la liste anti-IA :** « cash », « pas de panique », « sans engagement » (faux pour certains contrats).
- **Références à éviter :** ne pas présenter les règles des salariés comme celles des indépendants.
- **Longueur par défaut d'un article :** 800 à 1 500 mots selon le besoin.
- **Résumé en tête d'article :** oui, 3 lignes maximum.
- **Cadre par défaut si le type de page est clair :** MECE pour les guides, PAS pour les pages d'offre.
- **Title et description :** title de 55 à 60 caractères, description de 150 à 160.

## 7. Les données produit

| Fait | Valeur | Source (page, document, date) | Étiquette |
|---|---|---|---|
| Délai d'envoi de l'attestation | 48 h ouvrées | conditions générales Assurly, version de juin 2026 | LIVE |
| Formules mutuelle indépendant | Essentielle, Confort, Intégrale | page /mutuelle-independant/, sept. 2026 | LIVE |
| Délai de carence de la formule Essentielle | aucun | grille d'un assureur partenaire, à revérifier | À CONFIRMER |
| Réduction « premier mois offert » | | offre terminée le 30 juin 2026 | RETIRÉ |

## 8. Les auteurs

| Auteur | Rôle, expertise | Preuve vérifiable (lien) | Sujets |
|---|---|---|---|
| Claire M. | courtière, 12 ans de métier | inscription ORIAS (lien vers le registre) | mutuelle, prévoyance |

## 9. Les preuves de l'entreprise

| Preuve | Chiffre ou fait | Date | Publiable ? |
|---|---|---|---|
| Demandes reçues sur la prévoyance par des indépendants de moins de 3 ans d'activité | 41% des demandes | 1er semestre 2026, CRM Assurly | anonymisé |
| Erreur la plus fréquente constatée en rendez-vous | confusion entre mutuelle et prévoyance | relevé des courtiers, 2026 | oui |

## 10. Les concurrents

- https://www.concurrent-a.example (sitemap : /sitemap_index.xml)
- https://www.concurrent-b.example
- https://www.concurrent-c.example

## 11. Les outils connectés

- Search Console (export CSV), pas d'outil payant

## 12. Réglages des contrôles

```reglages
domaine : assurly.example
marques : Assurly
pourcentage : insecable
modaux : interdits
longueur : 800-1500
liens_internes : 5-9
resume : oui
etapes : non
interdits : cash | pas de panique | sans engagement
```

# assurly.example (fichier de site de test)

Assurly est une entreprise fictive. Ce fichier sert aux tests de la version 3
du pack : il reprend la forme d'un fichier de site client, sans client réel.

## Règles

- « à Assurly », jamais « chez Assurly ».
- Aucun prix d'Assurly dans un article : renvoyer au devis.
- Aucune entreprise privée citée, en exemple comme en source.
- « etc... » est l'écriture de l'auteur : on le garde.

```reglages
domaine : assurly.example
marques : Assurly
pourcentage : insecable
etc_suspension : oui
modaux : interdits
longueur : 800-1500
liens_internes : 5-9
resume : oui
etapes : non
interdits : compare plusieurs assureurs | de A à Z
entreprises_interdites : Stripe | Wise | Deel
prix_marque : interdit
```

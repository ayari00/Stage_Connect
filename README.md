# StageConnect

StageConnect est une interface web francophone permettant aux étudiants de
parcourir des offres de stages et de projets de fin d'études (PFE), puis de
suivre leurs candidatures.

## Fonctionnalités

- Catalogue de stages et de PFE avec recherche et filtres.
- Tri par date limite ou durée.
- Fiches détaillées avec missions, compétences et informations sur l'offre.
- Formulaire de candidature avec contrôle des doublons.
- Suivi des candidatures enregistrées dans le navigateur.
- Conseils pour préparer une candidature.
- Formulaire de contact.
- Interface responsive avec menu adapté aux petits écrans.

Les offres sont des données de démonstration. Les candidatures et leur statut
sont enregistrés uniquement dans le `localStorage` du navigateur.

## Pages

- `pages/index.html` : accueil et offres mises en avant.
- `pages/offres.html` : catalogue, recherche et filtres.
- `pages/details.html` : détail d'une offre.
- `pages/condidatures.html` : suivi des candidatures.
- `pages/conseils.html` : conseils de candidature.
- `pages/contact.html` : formulaire de contact.

## Structure du projet

```text
images/       Images utilisées par le site
pages/        Pages HTML
scripts/      Données et logique JavaScript
styles/       Feuilles de styles
```

## Lancement

Le projet utilise uniquement HTML, CSS et JavaScript.

Depuis la racine du projet, lancez un serveur local :

```powershell
py -m http.server 8000
```

Puis ouvrez <http://localhost:8000/pages/index.html>.

# Airliner Flight Simulator

Prototype de jeu de pilotage 3D dans le navigateur, pensé pour être hébergé gratuitement sur **GitHub Pages**. Le projet reprend certains principes généraux des jeux de simulation de vol (vol libre, missions, cockpit, caméras et commandes) avec une direction et des modèles procéduraux originaux. Il ne contient aucun code, modèle 3D, son ou fichier extrait de Turboprop Flight Simulator.

## Jouer en local

1. Décompresser le dossier.
2. Ouvrir un terminal dans `airliner-flight-sim`.
3. Lancer un serveur local, par exemple :

   ```bash
   python -m http.server 8000
   ```

4. Ouvrir `http://localhost:8000` dans un navigateur récent.

> Le jeu charge Three.js depuis jsDelivr et Google Fonts depuis Google Fonts : une connexion Internet est donc nécessaire.

## Publier sur GitHub Pages

1. Créer un dépôt GitHub, par exemple `airliner-flight-simulator`.
2. Envoyer **le contenu** de ce dossier à la racine du dépôt (`index.html`, `src/`, `README.md`).
3. Dans GitHub : **Settings → Pages**.
4. Dans **Build and deployment**, choisir **Deploy from a branch**, puis `main` et `/ (root)`.
5. Enregistrer et ouvrir l'adresse GitHub Pages affichée après publication.

## Commandes

| Action | Clavier | Écran tactile |
|---|---|---|
| Cabrer / piquer | W / S ou ↑ / ↓ | Flèches haut / bas |
| Incliner gauche / droite | A / D ou ← / → | Flèches gauche / droite |
| Lacet gauche / droite | Q / E | RUD ◀ / ▶ |
| Augmenter / réduire les gaz | Shift / Ctrl | THR + / − |
| Volets | F | Bouton FLAPS |
| Train d'atterrissage | G | Bouton TRAIN |
| Changer de caméra | C | Bouton CAMÉRA |
| Frein | B | Bouton FREIN |
| Pause | Échap | Bouton Ⅱ |

## Contenu du prototype

- Airbus A320, Boeing 737-800 et Airbus A350-900 stylisés en géométrie procédurale.
- Aéroport insulaire avec piste, taxiway, terminal, tour et environnement 3D.
- Vol libre depuis la piste et défi d'approche / atterrissage.
- Vues extérieure, cockpit et caméra rapprochée.
- Commandes clavier et commandes tactiles.
- Indications de vitesse, altitude, taux vertical, cap, gaz, volets et train.
- Modèle de vol simplifié, contact au sol et validation basique de l'atterrissage.

## Limites connues de cette version

C'est un **prototype jouable**, pas encore un simulateur réaliste au niveau d'un logiciel de formation. Les avions sont des modèles visuels procéduraux, le cockpit est simplifié, l'aéroport est fictif et le modèle aérodynamique est volontairement arcade. Les performances affichées servent au jeu et ne doivent jamais être utilisées pour préparer ou conduire un vol réel.

## Licence

Code original fourni pour usage personnel. Les marques et noms d'avions appartiennent à leurs propriétaires respectifs. Aucun lien officiel avec AXgamesoft, Airbus ou Boeing.

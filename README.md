# Suivi JAJ — Passeport Numérique d'Arbitrage

Application web **Google Apps Script + Google Sheets** destinée au suivi des **Juges Arbitres Jeunes (JAJ)** de handball (binômes, fiches individuelles, observations de match selon la grille FFHB A–D, tests physiques, stages, charte de l'arbitre et fiches mémo).

## Structure du dépôt

- `Code.gs` : Backend Google Apps Script (authentification SHA-256 + sel, gestion des sessions `CacheService`, cloisonnement des données par rôle `ADMIN` / `OBSERVATEUR` / `JAJ`, lecture/écriture sécurisée dans Google Sheets via `LockService`).
- `Index.html` : Interface web responsive (ordinateur & mobile iOS/Android) servie par `HtmlService`, avec recherche instantanée des binômes et des JAJ, navigation croisée entre fiches Binôme et JAJ, grille d'observation FFHB, page d'analyse statistique par binôme (courbe de progression, points forts et lacunes par domaine, évolution par domaine, carte de chaleur match par match), suivi physique et administration.
- `appsscript.json` : Manifeste de configuration Google Apps Script (`Europe/Paris`, V8).
- `preview/server.js` : Serveur Node.js local sans dépendance externe permettant de tester l'interface en local (`node preview/server.js` sur le port `3000`), avec des données fictives (dont un historique de 6 matchs pour le binôme MOREAU / BONNIN).
- `preview/build-standalone.js` : génère une version de démonstration autonome (un seul fichier HTML, sans serveur, données fictives) : `node preview/build-standalone.js` → `preview/standalone.html`.
- `CONCEPTION.md` : Document de conception fonctionnelle et technique.

## Documents de référence

- **Présentation Genially d'origine** (support actuel que l'application remplace) : https://view.genially.com/635003d84c48990010e7d438
- **Exemple de compte rendu d'observation (Word)**, structuré selon la grille FFHB A–D : [`docs/GEORGESCU_SORIN_GABRIEL_-GHOZAL_KAMEL_.docx`](docs/GEORGESCU_SORIN_GABRIEL_-GHOZAL_KAMEL_.docx)

## Déploiement sur Google Apps Script

1. Ouvrez le classeur Google Sheets servant de base de données.
2. Allez dans **Extensions > Apps Script**.
3. Copiez le contenu de `Code.gs` dans le fichier `Code.gs` (et vérifiez la constante `SPREADSHEET_ID` en haut du fichier).
4. Créez un fichier HTML nommé **`Index`** (`Index.html`) et collez-y l'intégralité du contenu de `Index.html`.
5. Cliquez sur **Déployer > Nouveau déploiement** :
   - Type : **Application Web**
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde** (l'accès aux données est protégé par l'authentification interne de l'application).

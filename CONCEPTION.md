# Conception de l'application web **Suivi JAJ**

> Document de réflexion fonctionnelle et technique pour la création du **Passeport numérique des Juges Arbitres Jeunes (JAJ)** — inspiré du *Passeport JAJ PACA (FFHANDBALL)* et des rapports d'observation terrain.

---

## 1. Vision & Objectif du projet

L'objectif de **Suivi JAJ** est de remplacer les supports actuels dispersés (présentations Genially statiques, comptes rendus Word envoyés par mail, tableurs de tests physiques, liens YouTube isolés) par une **application web centralisée, interactive et évolutive** permettant :

- Aux **accompagnateurs, observateurs et responsables CTA** d'évaluer les JAJ sur le terrain, de suivre leur progression physique et technique, et de structurer leurs retours.
- Aux **JAJ (et leurs binômes)** de consulter leur « Passeport JAJ » à tout moment, de visualiser leurs axes d'amélioration, leurs vidéos de matchs et leur évolution tout au long de la saison.
- Aux **structures (Clubs / Comités / Ligues)** de piloter le suivi d'une cohorte de jeunes arbitres de manière homogène.

---

## 2. Utilisateurs, Rôles & Permissions

Les données concernent souvent des **mineurs** (`-15`, `-17`, `-19`), ce qui impose une gestion stricte des accès :

| Rôle | Droits principaux |
| :--- | :--- |
| **JAJ (Juge Arbitre Jeune)** | Consulter son profil, son binôme, ses rapports d'observation, ses tests physiques, ses vidéos, ses retours de stage et la Charte de l'arbitre. Ajouter une auto-évaluation ou un commentaire post-match. |
| **Observateur / Accompagnateur** | Créer et modifier les rapports d'observation des matchs qu'il supervise, saisir les résultats de tests physiques, ajouter des vidéos et des retours de stage. |
| **Responsable CTA / Administrateur** | Gérer les saisons, les comptes JAJ, la composition des binômes, l'affectation des observateurs, les référentiels de notation, les statistiques globales et les exports. |
| **Parent / Représentant légal** *(optionnel)* | Accès en lecture seule au suivi de son enfant et gestion du consentement RGPD / droit à l'image. |

---

## 3. Modules Fonctionnels

### 3.1. Profils JAJ, Saisons & Binômes
- **Fiche JAJ individuelle** :
  - Nom, prénom, date de naissance, photo (en tenue officielle).
  - N° de licence FFHB, club d'appartenance, catégorie d'âge (`-15`, `-17`, etc.), grade/niveau d'arbitrage (ex. Club, Départemental, Régional, National).
  - Historique des saisons et statuts (actif, en formation, etc.).
- **Gestion des Binômes** :
  - Association de 2 JAJ sur une saison ou une compétition donnée.
  - Conservation de l'historique : si un binôme change en cours ou en fin de saison, chaque JAJ garde l'historique de ses matchs arbitrés et de ses évaluations.

### 3.2. Rapports d'Observation de Match (Cœur métier)
Directement calqué sur la grille FFHB et les rapports d'observation terrain :

1. **Contexte du match** :
   - Date, heure, lieu/gymnase, compétition/niveau.
   - Équipes en présence (Domicile / Extérieur + classement éventuel pour situer l'enjeu).
   - Score final, binôme observé, nom de l'observateur.
2. **Grille d'évaluation structurée (Notes + Commentaires)** :
   - **A — Protection du Jeu**
     - `A1 - Gestion des duels` (ex. rapport de force pivot, marchés, zones d'attaquant, passages en force)
     - `A2 - Continuité du jeu` (ex. jeu rapide, avantage, jeu passif)
   - **B — Protection des Joueurs**
     - `B1 - Irrégularités avec SPP – SPA` (ex. ceinturages, chocs au visage, poussettes, tirages de maillot, accrochages de bras)
     - `B2 - Comportements antisportifs SPP – SPA` (ex. contestations, attitudes provocatrices joueurs/entraîneurs)
   - **C — Savoir-Être**
     - `C1 - Technique d'arbitrage` (condition physique, permutations, communication binôme, gestuelle, coups de sifflet, placements champ/zone, protocoles exclusion et temps-mort, *body language*)
     - `C2 - Pouvoir décisionnel` (cohérence, constance, gestion des discussions avec les joueurs)
   - **D — Influence de l'arbitrage**
     - `D1 - Précision` (impact global du binôme sur le déroulement du match)
3. **Difficulté du match** :
   - Niveau : `Facile` | `Normal` | `Difficile` | `Très difficile`.
   - Origines des difficultés (multi-sélection) : `Relationnel`, `Score`, `Intensité`, `Duels`.
4. **Faits marquants minutés** :
   - Saisie d'événements horodatés pendant le match (ex. `12'30 - Mauvais bloc pivot`, `53'08 - Antisportif N°33 contestation`), idéalement cliquables si une vidéo est associée.
5. **Remarques ciblées & Conclusion** :
   - Distinction possible entre remarques pour le **binôme** et remarques **individuelles** (Arbitre 1 / Arbitre 2).
   - **Points forts** et **Axes d'amélioration prioritaires** (ces axes doivent remonter automatiquement sur la fiche du JAJ pour vérifier s'ils sont corrigés lors du match suivant).
   - Workflow de publication : `Brouillon` (visible uniquement par l'observateur) → `Publié` (notifié et visible par le binôme).

### 3.3. Tests Physiques & Suivi de Forme
- **Batterie de tests** (issue du Passeport PACA) :
  - `Bip Test` (palier)
  - `Abdos` (nombre de répétitions)
  - `Burpees` (nombre de répétitions)
  - `Dorsaux` (nombre de répétitions)
  - `20m de face` (temps en secondes/centièmes)
  - `20m de dos` (temps en secondes/centièmes)
- **Comparaison automatique et visualisation** :
  - Calcul automatique de l'écart par rapport à la session précédente.
  - Code couleur intelligent selon la métrique : **vert** = amélioration (score plus élevé pour Bip/Abdos/Burpees/Dorsaux, temps plus court pour les 20m), **rouge** = baisse.
  - Graphiques d'évolution sur la saison.

### 3.4. Suivi de Stage
- Fiche par stage (date, lieu, encadrants CTA, liste des JAJ).
- Champs dédiés :
  - *Impressions générales sur le stage*
  - *Parole libre accompagnateurs CTA*
  - *Ressenti / auto-bilan du JAJ*

### 3.5. Vidéothèque & Analyse Vidéo
- Rattachement de liens vidéo (YouTube non répertorié, Vimeo, etc.) aux matchs observés ou aux stages.
- Lecteur intégré dans l'application.
- *(Évolution)* Association des faits marquants minutés du rapport directement aux *timestamps* de la vidéo.

### 3.6. Charte de l'Arbitre & Boîte à Outils Pédagogique
- Page dédiée à la **Charte de l'Arbitre** (les 7 engagements officiels).
- Fiches mémo / protocoles intégrés (protocole d'exclusion temporaire 2', protocole temps-mort, positionnement arbitre de champ / arbitre de zone, gestion du temps 0 sur les marchés) pour que le JAJ puisse réviser au même endroit que ses retours de match.

### 3.7. Tableaux de Bord, Statistiques & Exports
- **Tableau de bord JAJ** : dernier rapport reçu, moyenne/tendance par critère (`A1` à `D1`), derniers axes d'amélioration à travailler, dernier bilan physique.
- **Tableau de bord CTA** : vue d'ensemble de la cohorte, alertes sur les JAJ n'ayant pas été observés depuis longtemps, suivi des progressions.
- **Export PDF** : génération propre d'un rapport d'observation ou du « Passeport JAJ » complet pour archivage, impression ou partage.

---

## 4. Contraintes UX & Usage Terrain

- **Mobile-first & Tablette** : Un observateur prend souvent ses notes en tribune ou juste après le match. L'interface web (`HtmlService`) doit être fluide sur téléphone, avec sauvegarde en brouillon possible.
- **Connexion réseau** : Apps Script nécessitant une connexion internet (4G/Wi-Fi), prévoir des formulaires légers et rapides à charger en gymnase.
- **Aide à la saisie** : Tags/raccourcis rapides pour les observations fréquentes (ex. *tirage de maillot*, *placement 9m*, *protocole temps mort*, *jeu passif*) afin d'accélérer la rédaction.

---

## 5. Architecture Technique Retenue : Google Apps Script + Google Sheets

### 5.1. Stack & Déploiement
- **Interface Web (Frontend)** : HTML5 / CSS3 (Tailwind CSS ou Bootstrap via CDN) / JavaScript vanilla servi par `HtmlService` de Google Apps Script. Communication asynchrone avec le serveur via `google.script.run`.
- **Backend** : Google Apps Script (`Code.gs` et modules `.gs` dédiés) utilisant `SpreadsheetApp` pour la lecture/écriture et `LockService` pour éviter les conflits d'écriture simultanée.
- **Base de données** : Un classeur **Google Sheets** privé (hébergé sur le Google Drive du propriétaire).
- **Stockage médias & Exports** :
  - Photos de profil : dossier **Google Drive** dédié (ou URLs sécurisées).
  - Vidéos : liens YouTube (non répertoriés) intégrés en `<iframe>`.
  - Exports PDF : génération à partir d'un Google Doc modèle ou d'un template HTML converti en PDF via `Utilities` / `DriveApp`.
- **Mode de déploiement Web App** :
  - *Exécuter en tant que* : **Moi** (le propriétaire du Sheet et du script).
  - *Qui a accès* : **Tout le monde** (l'accès aux données est ensuite verrouillé par l'écran de connexion interne de l'application).
  - **Avantage clé** : Aucun JAJ ni observateur n'a besoin d'accéder directement au Google Sheet ; le classeur reste **100 % privé**, et il n'y a pas d'écran d'avertissement OAuth Google pour les utilisateurs.

### 5.2. Authentification & Gestion des Droits (Option 2 retenue)
- **Connexion interne par Email + Mot de passe / Code PIN** :
  - Écran de connexion à l'ouverture de l'application (fonctionne avec n'importe quelle adresse email, Gmail ou non, sans configuration Google Cloud OAuth).
  - Les mots de passe/codes ne sont **jamais stockés en clair** : ils sont hachés (SHA-256 avec sel via `Utilities.computeDigest`) dans l'onglet `Utilisateurs`.
  - Après vérification côté serveur, un **jeton de session temporaire** (`CacheService` + `sessionStorage`) est attribué à l'utilisateur.
- **Contrôle des rôles côté client ET côté serveur** :
  - **Interface Admin masquée** : L'onglet/menu *Administration* (gestion des utilisateurs, attribution des rôles `ADMIN` / `OBSERVATEUR` / `JAJ`, activation/désactivation des comptes, réinitialisation de mot de passe, gestion des binômes) n'est affiché que si le rôle retourné est `ADMIN`.
  - **Sécurité côté serveur** : Chaque fonction sensible dans `Code.gs` revérifie systématiquement la validité du jeton de session et le rôle de l'utilisateur avant de lire ou modifier le Google Sheet.

### 5.3. Structure du Google Sheet (Onglets)
1. **`Utilisateurs`** : `id`, `email`, `password_hash`, `salt`, `role` (`ADMIN` | `OBSERVATEUR` | `JAJ`), `jaj_id` (si JAJ), `nom_affiche`, `actif` (`TRUE`/`FALSE`), `derniere_connexion`.
2. **`JAJ`** : `id`, `nom`, `prenom`, `date_naissance`, `categorie`, `club`, `numero_licence`, `grade`, `photo_url`, `actif`.
3. **`Binomes`** : `id`, `saison`, `nom_binome`, `jaj_1_id`, `jaj_2_id`, `actif`.
4. **`Observations`** : `id`, `date_match`, `competition`, `lieu`, `equipe_dom`, `equipe_ext`, `score`, `binome_id`, `observateur_id`, `note_A1`, `comm_A1`, `note_A2`, `comm_A2`, `note_B1`, `comm_B1`, `note_B2`, `comm_B2`, `note_C1`, `comm_C1`, `note_C2`, `comm_C2`, `note_D1`, `comm_D1`, `difficulte_niveau`, `difficulte_sources`, `remarques_jaj1`, `remarques_jaj2`, `points_forts`, `axes_amelioration`, `conclusion`, `statut` (`BROUILLON` | `PUBLIE`), `video_url`.
5. **`Faits_Marquants`** : `id`, `observation_id`, `minute`, `description`, `timestamp_video`.
6. **`Tests_Physiques`** : `id`, `jaj_id`, `date_session`, `bip_test`, `abdos`, `burpees`, `dorsaux`, `sprint_20m_face`, `sprint_20m_dos`, `commentaire`.
7. **`Stages`** : `id`, `titre`, `date_debut`, `date_fin`, `lieu`, `encadrants`, `jaj_ids`, `impressions_generales`, `parole_cta`.
8. **`Config`** *(optionnel)* : `cle`, `valeur` (saison en cours, texte de la Charte de l'arbitre, paramètres généraux).

---

## 6. Sécurité & RGPD (Public Mineur)

- Le Google Sheet reste strictement privé (seul le compte propriétaire et les scripts exécutés en son nom y accèdent).
- Cloisonnement strict côté serveur (`Code.gs`) : un JAJ connecté ne reçoit que ses propres données et celles de son binôme.
- Consentement explicite des représentants légaux pour les JAJ mineurs (photos et vidéos de matchs).
- Vidéos hébergées en mode *non répertorié* et affichées uniquement aux utilisateurs authentifiés concernés.

---

## 7. Feuille de Route Suggérée (Apps Script)

### Phase 1 — MVP (Socle fonctionnel)
- Création du Google Sheet structuré (`Utilisateurs`, `JAJ`, `Binomes`, `Observations`, `Tests_Physiques`, `Stages`, `Config`).
- Système d'authentification (Email + mot de passe haché) + gestion de session.
- **Interface Admin** (visible uniquement aux `ADMIN`) : créer/modifier les utilisateurs, rôles, fiches JAJ et binômes.
- Formulaire complet de **Rapport d'observation** (`A1` à `D1`, difficultés, remarques individuelles/binôme, conclusion) + consultation par le JAJ.
- Saisie et affichage comparatif des **Tests physiques** (indicateurs vert/rouge automatiques).
- Page **Charte de l'arbitre**.

### Phase 2 — Enrichissement
- Intégration des **Vidéos de matchs** (YouTube) et des **Faits marquants** horodatés.
- Module **Stages** (retours CTA & impressions).
- Tableaux de bord graphiques (évolution des notes et des tests physiques).
- Export **PDF** d'un rapport ou du Passeport JAJ complet via Google Docs / HTML.

### Phase 3 — Confort & Terrain
- Auto-évaluation du JAJ après match + notifications par email (`MailApp`) lors de la publication d'un nouveau rapport.
- Rappels de protocoles et fiches pédagogiques interactives intégrées.


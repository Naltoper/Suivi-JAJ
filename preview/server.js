/**
 * Serveur de prévisualisation local pour Suivi JAJ
 * Simule fidèlement l'API Google Apps Script (Code.gs) pour tester Index.html dans le navigateur.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const INDEX_PATH = path.join(__dirname, '..', 'Index.html');

function hashPassword(password, salt) {
  return crypto.createHash('sha256').update(salt + ':' + password).digest('hex');
}

const sessions = new Map();

const db = {
  Utilisateurs: [
    { id: 'U1', email: 'admin@suivi-jaj.fr', password_hash: hashPassword('Admin2026!', 'salt_admin_1'), salt: 'salt_admin_1', role: 'ADMIN', jaj_id: '', nom_affiche: 'Responsable CTA', actif: 'TRUE', derniere_connexion: '' },
    { id: 'U2', email: 'observateur@suivi-jaj.fr', password_hash: hashPassword('Obs2026!', 'salt_obs_1'), salt: 'salt_obs_1', role: 'OBSERVATEUR', jaj_id: '', nom_affiche: 'Marc LEFEBVRE', actif: 'TRUE', derniere_connexion: '' },
    { id: 'U4', email: 'sophie.laurent@suivi-jaj.fr', password_hash: hashPassword('Obs2026!', 'salt_obs_2'), salt: 'salt_obs_2', role: 'OBSERVATEUR', jaj_id: '', nom_affiche: 'Sophie LAURENT', actif: 'TRUE', derniere_connexion: '' },
    { id: 'U5', email: 'karim.benali@suivi-jaj.fr', password_hash: hashPassword('Obs2026!', 'salt_obs_3'), salt: 'salt_obs_3', role: 'OBSERVATEUR', jaj_id: '', nom_affiche: 'Karim BENALI', actif: 'TRUE', derniere_connexion: '' },
    { id: 'U3', email: 'lucas.moreau@suivi-jaj.fr', password_hash: hashPassword('Jaj2026!', 'salt_jaj_1'), salt: 'salt_jaj_1', role: 'JAJ', jaj_id: 'JAJ1', nom_affiche: 'Lucas MOREAU', actif: 'TRUE', derniere_connexion: '' },
    { id: 'U6', email: 'gabriel.georgescu@suivi-jaj.fr', password_hash: hashPassword('Jaj2026!', 'salt_jaj_2'), salt: 'salt_jaj_2', role: 'JAJ', jaj_id: 'JAJ3', nom_affiche: 'Gabriel GEORGESCU', actif: 'TRUE', derniere_connexion: '' },
    { id: 'U7', email: 'lea.martin@suivi-jaj.fr', password_hash: hashPassword('Jaj2026!', 'salt_jaj_3'), salt: 'salt_jaj_3', role: 'JAJ', jaj_id: 'JAJ5', nom_affiche: 'Léa MARTIN', actif: 'TRUE', derniere_connexion: '' }
  ],
  JAJ: [
    { id: 'JAJ1', nom: 'MOREAU', prenom: 'Lucas', date_naissance: '2006-06-14', categorie: '-17', club: 'CHATEAUNEUF LES MARTIGUES', numero_licence: '6313027103020', grade: 'JAJ T2', photo_url: '', actif: 'TRUE' },
    { id: 'JAJ2', nom: 'BONNIN', prenom: 'Timothé', date_naissance: '2006-10-13', categorie: '-17', club: 'CHATEAUNEUF LES MARTIGUES', numero_licence: '6313027102623', grade: 'JAJ T2', photo_url: '', actif: 'TRUE' },
    { id: 'JAJ3', nom: 'GEORGESCU', prenom: 'Sorin Gabriel', date_naissance: '2005-03-22', categorie: '-19', club: 'PAUC HANDBALL', numero_licence: '6313001408812', grade: 'JAJ T3', photo_url: '', actif: 'TRUE' },
    { id: 'JAJ4', nom: 'GHOZAL', prenom: 'Kamel', date_naissance: '2005-09-08', categorie: '-19', club: 'PAUC HANDBALL', numero_licence: '6313001409145', grade: 'JAJ T3', photo_url: '', actif: 'TRUE' },
    { id: 'JAJ5', nom: 'MARTIN', prenom: 'Léa', date_naissance: '2008-02-19', categorie: '-15', club: 'TOULON SAINT-CYR', numero_licence: '6383009204411', grade: 'JAJ T1', photo_url: '', actif: 'TRUE' },
    { id: 'JAJ6', nom: 'BERNARD', prenom: 'Chloé', date_naissance: '2008-05-30', categorie: '-15', club: 'TOULON SAINT-CYR', numero_licence: '6383009204789', grade: 'JAJ T1', photo_url: '', actif: 'TRUE' }
  ],
  Binomes: [
    { id: 'BIN1', saison: '2026-2027', nom_binome: 'MOREAU / BONNIN', jaj_1_id: 'JAJ1', jaj_2_id: 'JAJ2', actif: 'TRUE' },
    { id: 'BIN2', saison: '2026-2027', nom_binome: 'GEORGESCU / GHOZAL', jaj_1_id: 'JAJ3', jaj_2_id: 'JAJ4', actif: 'TRUE' },
    { id: 'BIN3', saison: '2026-2027', nom_binome: 'MARTIN / BERNARD', jaj_1_id: 'JAJ5', jaj_2_id: 'JAJ6', actif: 'TRUE' },
    { id: 'BIN4', saison: '2025-2026', nom_binome: 'MOREAU / GHOZAL', jaj_1_id: 'JAJ1', jaj_2_id: 'JAJ4', actif: 'FALSE' }
  ],
  Observations: [
    {
      id: 'OBS1', date_match: '2026-12-06', competition: 'Championnat -17 Excellence', lieu: 'Gymnase Municipal',
      equipe_dom: 'SMUC', equipe_ext: 'Draguignan', classement_dom: '3ème', classement_ext: '11ème',
      score: '28 - 26', binome_id: 'BIN1', observateur_id: 'U2',
      note_A1: '7', comm_A1: 'Bonne gestion globale des duels. Intervenir davantage sur les tirages de maillot au pivot.',
      note_A2: '8', comm_A2: 'Jeu rapide bien favorisé. Laisser 1-2s avant de siffler sur les tirs.',
      note_B1: '7', comm_B1: 'Cadre posé rapidement (2 avertissements puis exclusions justifiées).',
      note_B2: '8', comm_B2: 'Contestation du N°33 sanctionnée avec justesse à la 53e.',
      note_C1: '6', comm_C1: 'Bonne condition physique. Aller plus vers la touche et les 9m.',
      note_C2: '7', comm_C2: 'Binôme cohérent. Couper court aux discussions.',
      note_D1: '', comm_D1: 'Match entre le 3ème et le 11ème bien tenu sans influence négative.',
      difficulte_niveau: 'Normal', difficulte_sources: 'Duels, Intensité',
      remarques_jaj1: 'Attention au body language et coups de sifflet parfois rapides.',
      remarques_jaj2: 'Rapprocher le placement en arbitre de champ des 9m.',
      points_forts: 'Cohérence du binôme, continuité du jeu rapide.',
      axes_amelioration: 'Gestion des tirages de maillot au pivot; Déplacements vers la touche et les 9m; Protocole exclusion',
      conclusion: 'Prestation solide et encourageante.',
      statut: 'PUBLIE', video_url: ''
    },
    {
      id: 'OBS2', date_match: '2026-11-15', competition: 'Championnat -17 Excellence', lieu: 'Halle Martigues',
      equipe_dom: 'Martigues', equipe_ext: 'Istres', classement_dom: '2ème', classement_ext: '4ème',
      score: '24 - 24', binome_id: 'BIN1', observateur_id: 'U4',
      note_A1: '6.5', comm_A1: 'Lecture correcte des passages en force. Quelques hésitations sur les marchés avec temps 0.',
      note_A2: '7.5', comm_A2: 'Bons engagements rapides laissés. Jeu passif signalé un peu tardivement.',
      note_B1: '7', comm_B1: 'Bonne protection des ailiers en contre-attaque.',
      note_B2: '7.5', comm_B2: 'Bancs bien gérés malgré une fin de match tendue.',
      note_C1: '6.5', comm_C1: "Permutations fluides. Pensez à refaire le geste d'exclusion à 5m de la table.",
      note_C2: '7', comm_C2: 'Décisions assumées dans le money-time.',
      note_D1: '', comm_D1: 'Match serré du haut de tableau arbitré avec sang-froid.',
      difficulte_niveau: 'Difficile', difficulte_sources: 'Score, Intensité',
      remarques_jaj1: 'Prendre 1 seconde de plus sur la lecture des appuis en intervalle externe.',
      remarques_jaj2: "Être plus mobile en arbitre de zone quand le ballon est à l'opposé.",
      points_forts: 'Calme dans les dernières minutes, bonne entente du binôme.',
      axes_amelioration: "Anticipation du jeu passif; Lecture du temps 0 sur attaque d'intervalle",
      conclusion: 'Match nul intense bien maîtrisé.',
      statut: 'PUBLIE', video_url: ''
    },
    {
      id: 'OBS3', date_match: '2026-10-18', competition: 'Coupe Régionale -17', lieu: 'Gymnase Piot',
      equipe_dom: 'Vitrolles', equipe_ext: 'Salon', classement_dom: '6ème', classement_ext: '8ème',
      score: '31 - 27', binome_id: 'BIN1', observateur_id: 'U5',
      note_A1: '6', comm_A1: 'Tolérance excessive sur les accrochages de bras en première mi-temps.',
      note_A2: '7', comm_A2: 'Bonne fluidité en transition offensive.',
      note_B1: '6.5', comm_B1: "2 exclusions oubliées sur poussettes en l'air.",
      note_B2: '7.5', comm_B2: 'Bonne attitude face aux contestations du coach visiteur.',
      note_C1: '6', comm_C1: "Coups de sifflet parfois hésitants, manque d'amplitude gestuelle.",
      note_C2: '6.5', comm_C2: "Reprise d'autorité réussie après la pause.",
      note_D1: '', comm_D1: 'Début de rencontre timide puis nette montée en puissance.',
      difficulte_niveau: 'Normal', difficulte_sources: 'Duels',
      remarques_jaj1: 'Affirmer davantage les coups de sifflet sur les fautes graves.',
      remarques_jaj2: 'Communiquer davantage du regard avec le partenaire sur les changements de zone.',
      points_forts: 'Bonne réaction en seconde période.',
      axes_amelioration: 'Fermeté sur les fautes en l’air; Gestuelle plus ample',
      conclusion: 'Progression encourageante sur le deuxième acte.',
      statut: 'PUBLIE', video_url: ''
    },
    {
      id: 'OBS4', date_match: '2026-12-12', competition: 'Championnat -19 National', lieu: 'Gymnase Charlon',
      equipe_dom: 'Aubagne', equipe_ext: 'La Crau', classement_dom: '1er', classement_ext: '3ème',
      score: '33 - 30', binome_id: 'BIN2', observateur_id: 'U5',
      note_A1: '8', comm_A1: 'Excellente analyse des duels au pivot et des blocs illicites.',
      note_A2: '8', comm_A2: 'Jeu rapide protégé, avantages respectés avec justesse.',
      note_B1: '7.5', comm_B1: 'Sanctions progressives cohérentes sur les chocs au visage.',
      note_B2: '8', comm_B2: "Gestion exemplaire d'une contestation du N°14.",
      note_C1: '7.5', comm_C1: 'Placements justes en touche et bonne profondeur.',
      note_C2: '8', comm_C2: 'Très bonne emprise sur un choc du podium.',
      note_D1: '', comm_D1: 'Prestation de haut niveau dans un match engagé.',
      difficulte_niveau: 'Difficile', difficulte_sources: 'Intensité, Duels',
      remarques_jaj1: 'Attention à ne pas fixer le banc après une exclusion (Gabriel).',
      remarques_jaj2: 'Garder la même rigueur sur les 3m en fin de match (Kamel).',
      points_forts: 'Emprise sur le match, lecture technique et cohérence.',
      axes_amelioration: 'Maintenir la distance de sécurité lors des exclusions; Gestion des fins de temps-mort à 50s',
      conclusion: "Très belle prestation d'ensemble.",
      statut: 'PUBLIE', video_url: ''
    },
    {
      id: 'OBS5', date_match: '2026-11-22', competition: "Championnat -19 National", lieu: "Arena Pays d'Aix",
      equipe_dom: "Pays d'Aix", equipe_ext: 'Nice', classement_dom: '4ème', classement_ext: '2ème',
      score: '27 - 29', binome_id: 'BIN2', observateur_id: 'U4',
      note_A1: '7', comm_A1: 'Bonne tenue de la zone des 6m malgré un gros gabarit au pivot.',
      note_A2: '7.5', comm_A2: 'Signalement rapide du jeu passif sur phases latérales.',
      note_B1: '7', comm_B1: 'Main au visage bien sanctionnée par 2 minutes immédiates.',
      note_B2: '7', comm_B2: 'Une discussion tolérée trop longtemps avec le capitaine local.',
      note_C1: '7', comm_C1: 'Bonne condition physique sur 60 minutes.',
      note_C2: '7', comm_C2: 'Passage à vide de 4 minutes bien corrigé après le temps mort.',
      note_D1: '', comm_D1: 'Arbitrage neutre et équilibré face à deux équipes offensives.',
      difficulte_niveau: 'Difficile', difficulte_sources: 'Relationnel, Score',
      remarques_jaj1: "Couper court aux discussions dès l'approche du joueur.",
      remarques_jaj2: "Reculer vers le corner en arbitre de zone ballon à l'opposé.",
      points_forts: 'Condition physique, signalement précoce du jeu passif.',
      axes_amelioration: 'Couper court aux contestations; Placement arbitre de zone ballon opposé',
      conclusion: 'Match solide dans une salle bruyante.',
      statut: 'PUBLIE', video_url: ''
    },
    {
      id: 'OBS6', date_match: '2026-10-25', competition: 'Championnat -19 National', lieu: 'Palais des Sports',
      equipe_dom: 'Marseille Nord', equipe_ext: 'Avignon', classement_dom: '7ème', classement_ext: '5ème',
      score: '25 - 22', binome_id: 'BIN2', observateur_id: 'U2',
      note_A1: '6.5', comm_A1: "Marchés parfois sévères sur attaques d'intervalles externes.",
      note_A2: '7.5', comm_A2: 'Bonnes relances rapides autorisées.',
      note_B1: '7', comm_B1: 'Ceinturages sanctionnés avec constance.',
      note_B2: '7.5', comm_B2: 'Climat serein maintenu tout au long du match.',
      note_C1: '6.5', comm_C1: 'Protocole temps-mort à systématiser à la table.',
      note_C2: '7', comm_C2: 'Bonne complémentarité du binôme.',
      note_D1: '', comm_D1: 'Rencontre maîtrisée de bout en bout.',
      difficulte_niveau: 'Normal', difficulte_sources: 'Duels',
      remarques_jaj1: 'Analyser le rééquilibrage mécanique avant de siffler marché.',
      remarques_jaj2: 'Penser à récupérer le score à la table à chaque temps-mort.',
      points_forts: 'Constance sur les fautes au pivot.',
      axes_amelioration: "Appliquer le protocole temps-mort systématiquement; Lecture des appuis en intervalle externe",
      conclusion: 'Base encourageante pour la phase aller.',
      statut: 'PUBLIE', video_url: ''
    },
    {
      id: 'OBS7', date_match: '2026-12-05', competition: 'Championnat -15 Régional', lieu: 'Gymnase Vert Coteau',
      equipe_dom: 'Toulon', equipe_ext: 'Fréjus', classement_dom: '2ème', classement_ext: '5ème',
      score: '22 - 19', binome_id: 'BIN3', observateur_id: 'U4',
      note_A1: '7', comm_A1: "Bonne détection des zones d'attaquant et reprises de dribble.",
      note_A2: '7.5', comm_A2: "Encouragement du jeu vers l'avant.",
      note_B1: '7.5', comm_B1: "Avertissements verbaux efficaces dès l'entame.",
      note_B2: '8', comm_B2: 'Très bon climat relationnel avec les jeunes joueurs.',
      note_C1: '6.5', comm_C1: 'Gestuelle claire mais coups de sifflet à renforcer en intensité.',
      note_C2: '7', comm_C2: 'Binôme soudé et attentif.',
      note_D1: '', comm_D1: 'Arbitrage pédagogique et juste pour la catégorie.',
      difficulte_niveau: 'Facile', difficulte_sources: 'Duels',
      remarques_jaj1: 'Siffler avec plus de fermeté sur les jets francs.',
      remarques_jaj2: "Se rapprocher davantage de la ligne de touche en phase d'attaque placée.",
      points_forts: 'Pédagogie, sérénité et écoute entre partenaires.',
      axes_amelioration: 'Puissance du coup de sifflet; Écartement vers la touche',
      conclusion: 'Progression très nette par rapport au mois dernier.',
      statut: 'PUBLIE', video_url: ''
    },
    {
      id: 'OBS8', date_match: '2026-11-08', competition: 'Championnat -15 Régional', lieu: 'Espace Sports Hyères',
      equipe_dom: 'Hyères', equipe_ext: 'Cannes', classement_dom: '6ème', classement_ext: '4ème',
      score: '20 - 23', binome_id: 'BIN3', observateur_id: 'U2',
      note_A1: '6', comm_A1: 'Quelques difficultés à fixer la limite du combat sur le pivot.',
      note_A2: '6.5', comm_A2: 'Avantage parfois coupé trop vite sur tirs aux 9m.',
      note_B1: '6.5', comm_B1: 'Tirages de maillot à sanctionner plus tôt.',
      note_B2: '7', comm_B2: 'Bonne gestion des bancs.',
      note_C1: '6', comm_C1: 'Placements trop statiques en arbitre de zone.',
      note_C2: '6.5', comm_C2: "Besoin de plus d'assurance dans la prise de décision.",
      note_D1: '', comm_D1: 'Première observation encourageante sur un match disputé.',
      difficulte_niveau: 'Normal', difficulte_sources: 'Intensité',
      remarques_jaj1: 'Laisser 1 à 2 secondes avant de siffler sur les tirs.',
      remarques_jaj2: "Accompagner l'ailier en avançant/reculant selon la position du ballon.",
      points_forts: 'Attitude positive, volonté de bien faire.',
      axes_amelioration: "Attendre avant de couper l'avantage; Mobilité en arbitre de zone",
      conclusion: 'Premiers repères posés, à confirmer au prochain tour.',
      statut: 'PUBLIE', video_url: ''
    },
    {
      id: 'OBS9', date_match: '2026-03-14', competition: 'Coupe Départementale -17', lieu: 'Gymnase Vallier',
      equipe_dom: 'Marseille Sud', equipe_ext: 'Allauch', classement_dom: '4ème', classement_ext: '3ème',
      score: '26 - 25', binome_id: 'BIN4', observateur_id: 'U4',
      note_A1: '6.5', comm_A1: 'Bonne implication dans les duels malgré une fin de match tendue.',
      note_A2: '7', comm_A2: 'Relances rapides bien accompagnées.',
      note_B1: '7', comm_B1: "Sanctions justes sur les fautes d'antijeu.",
      note_B2: '7.5', comm_B2: 'Calme conservé face aux bancs.',
      note_C1: '6.5', comm_C1: "Placement en zone à affiner sur les tirs à l'aile.",
      note_C2: '7', comm_C2: 'Décisions cohérentes dans les 5 dernières minutes.',
      note_D1: '', comm_D1: 'Match couperet de coupe bien tenu par le binôme de la saison passée.',
      difficulte_niveau: 'Normal', difficulte_sources: 'Score',
      remarques_jaj1: 'Bonne lecture des passages en force (Lucas).',
      remarques_jaj2: 'Être plus réactif sur les permutations (Kamel).',
      points_forts: 'Sang-froid dans le money-time.',
      axes_amelioration: 'Placement arbitre de zone sur tirs aux ailes',
      conclusion: 'Bon match de coupe pour ce binôme.',
      statut: 'PUBLIE', video_url: ''
    },
    {
      id: 'OBS10', date_match: '2026-12-15', competition: 'Championnat -17 Excellence', lieu: 'Gymnase Vallon',
      equipe_dom: 'Châteauneuf', equipe_ext: 'Gardanne', classement_dom: '4ème', classement_ext: '6ème',
      score: '29 - 27', binome_id: 'BIN1', observateur_id: 'U2',
      note_A1: '7.5', comm_A1: 'Nette progression sur la tenue des duels au pivot.',
      note_A2: '8', comm_A2: 'Avantages bien laissés sur les montées de balle.',
      note_B1: '7', comm_B1: 'Sanctions progressives cohérentes.',
      note_B2: '7.5', comm_B2: 'Calme maintenu auprès des deux bancs.',
      note_C1: '7', comm_C1: 'Meilleur écartement vers la ligne de touche.',
      note_C2: '7.5', comm_C2: 'Décisions claires en fin de rencontre.',
      note_D1: '', comm_D1: 'Rapport en cours de finalisation avant publication au binôme.',
      difficulte_niveau: 'Normal', difficulte_sources: 'Intensité',
      remarques_jaj1: "Continuer sur cette dynamique d'autorité calme.",
      remarques_jaj2: 'Placement aux 9m bien amélioré.',
      points_forts: 'Progrès visibles sur les axes du match précédent.',
      axes_amelioration: 'Maintenir la rigueur sur la distance des 3 mètres en fin de match',
      conclusion: "Brouillon en attente de relecture par l'observateur.",
      statut: 'BROUILLON', video_url: ''
    }
  ],
  Faits_Marquants: [
    { id: 'FM1', observation_id: 'OBS1', minute: "12'30", description: 'Mauvais bloc sifflé justement au pivot qui écarte les bras', timestamp_video: '' },
    { id: 'FM2', observation_id: 'OBS1', minute: "53'08", description: 'Comportement antisportif sanctionné contre le N°33 pour contestations', timestamp_video: '' },
    { id: 'FM3', observation_id: 'OBS2', minute: "18'40", description: "Temps-mort : bon point fait à la table mais reprise tardive à 1'08", timestamp_video: '' },
    { id: 'FM4', observation_id: 'OBS2', minute: "57'15", description: "Passage en force décisif bien lu dans l'axe central", timestamp_video: '' },
    { id: 'FM5', observation_id: 'OBS3', minute: "24'10", description: "Poussette en l'air sur l'ailier gauche non sanctionnée de 2 minutes", timestamp_video: '' },
    { id: 'FM6', observation_id: 'OBS4', minute: "39'50", description: "Exclusion 2' + protocole table impeccables suite à une main au visage", timestamp_video: '' },
    { id: 'FM7', observation_id: 'OBS5', minute: "44'12", description: "Temps mort d'Aix permettant de couper une série de contestations", timestamp_video: '' },
    { id: 'FM8', observation_id: 'OBS6', minute: "14'05", description: 'Jeu passif signalé avec justesse après 4 passes latérales', timestamp_video: '' },
    { id: 'FM9', observation_id: 'OBS7', minute: "31'20", description: "Zone d'attaquant sifflée avec autorité sur l'aile droite", timestamp_video: '' },
    { id: 'FM10', observation_id: 'OBS8', minute: "21'55", description: 'Coup de sifflet trop rapide coupant un but valable sur avantage', timestamp_video: '' }
  ],
  Tests_Physiques: [
    { id: 'TP1', jaj_id: 'JAJ1', date_session: '2026-09-15', bip_test: '8.5', abdos: '46', burpees: '22', dorsaux: '110', sprint_20m_face: '4.10', sprint_20m_dos: '4.70', commentaire: 'Test de rentrée' },
    { id: 'TP2', jaj_id: 'JAJ1', date_session: '2026-11-20', bip_test: '9', abdos: '51', burpees: '24', dorsaux: '121', sprint_20m_face: '3.95', sprint_20m_dos: '4.54', commentaire: 'Session intermédiaire' },
    { id: 'TP3', jaj_id: 'JAJ2', date_session: '2026-09-15', bip_test: '10.3', abdos: '75', burpees: '25', dorsaux: '85', sprint_20m_face: '3.12', sprint_20m_dos: '3.45', commentaire: 'Test de rentrée' },
    { id: 'TP4', jaj_id: 'JAJ2', date_session: '2026-11-20', bip_test: '9', abdos: '69', burpees: '26', dorsaux: '72', sprint_20m_face: '3.95', sprint_20m_dos: '4.43', commentaire: 'Session intermédiaire' },
    { id: 'TP5', jaj_id: 'JAJ3', date_session: '2026-09-15', bip_test: '10', abdos: '64', burpees: '28', dorsaux: '95', sprint_20m_face: '3.40', sprint_20m_dos: '4.05', commentaire: 'Test de rentrée' },
    { id: 'TP6', jaj_id: 'JAJ3', date_session: '2026-11-20', bip_test: '10.5', abdos: '70', burpees: '31', dorsaux: '102', sprint_20m_face: '3.28', sprint_20m_dos: '3.92', commentaire: 'Session intermédiaire' },
    { id: 'TP7', jaj_id: 'JAJ4', date_session: '2026-09-15', bip_test: '9.5', abdos: '60', burpees: '24', dorsaux: '90', sprint_20m_face: '3.55', sprint_20m_dos: '4.18', commentaire: 'Test de rentrée' },
    { id: 'TP8', jaj_id: 'JAJ4', date_session: '2026-11-20', bip_test: '10', abdos: '65', burpees: '27', dorsaux: '88', sprint_20m_face: '3.48', sprint_20m_dos: '4.10', commentaire: 'Session intermédiaire' },
    { id: 'TP9', jaj_id: 'JAJ5', date_session: '2026-09-15', bip_test: '8', abdos: '42', burpees: '19', dorsaux: '76', sprint_20m_face: '3.85', sprint_20m_dos: '4.55', commentaire: 'Test de rentrée' },
    { id: 'TP10', jaj_id: 'JAJ5', date_session: '2026-11-20', bip_test: '8.5', abdos: '48', burpees: '22', dorsaux: '84', sprint_20m_face: '3.74', sprint_20m_dos: '4.40', commentaire: 'Session intermédiaire' },
    { id: 'TP11', jaj_id: 'JAJ6', date_session: '2026-09-15', bip_test: '8.5', abdos: '45', burpees: '21', dorsaux: '80', sprint_20m_face: '3.80', sprint_20m_dos: '4.48', commentaire: 'Test de rentrée' },
    { id: 'TP12', jaj_id: 'JAJ6', date_session: '2026-11-20', bip_test: '8', abdos: '44', burpees: '23', dorsaux: '85', sprint_20m_face: '3.79', sprint_20m_dos: '4.35', commentaire: 'Session intermédiaire' }
  ],
  Stages: [
    { id: 'ST1', titre: 'Stage Perfectionnement JAJ T2/T3', date_debut: '2026-11-14', date_fin: '2026-11-15', lieu: 'CREPS Aix-en-Provence', encadrants: 'Marc LEFEBVRE, Karim BENALI', jaj_ids: 'JAJ1, JAJ2, JAJ3, JAJ4', impressions_generales: "Groupe impliqué et à l'écoute sur les ateliers terrain.", parole_cta: 'Continuer le travail sur les déplacements vers la touche et la gestuelle codifiée.' },
    { id: 'ST2', titre: 'Stage Rentrée Jeunes Arbitres T1', date_debut: '2026-10-10', date_fin: '2026-10-11', lieu: 'Toulon Palais des Sports', encadrants: 'Sophie LAURENT', jaj_ids: 'JAJ5, JAJ6', impressions_generales: 'Très bon esprit de cohésion et envie de progresser sur les placements.', parole_cta: 'Prendre confiance dans le coup de sifflet et bien appliquer les protocoles de temps-mort.' }
  ],
  Config: {
    saison_courante: '2026-2027',
    titre_app: 'Suivi JAJ - Passeport Numérique',
    charte: "Tu seras un Acteur du Jeu.|Tu devras respecter les joueurs, dirigeants et spectateurs.|Tu devras bien veiller au bon déroulement du match.|Tu seras impartial, honnête et objectif.|Tu porteras une tenue officielle.|Tu connaîtras et appliqueras les Règles de jeu.|Tu continueras à t'entraîner afin de maintenir ta forme physique."
  }
};

// Historique supplémentaire (prévisualisation uniquement) pour illustrer la page d'analyse statistique du binôme BIN1
[
  ['OBS_H1', '2026-09-13', 'Istres', 'Aubagne', '25 - 22', ['5.5','6.5','6','7','5','6','6']],
  ['OBS_H2', '2026-09-27', 'Vitrolles', 'SMUC', '29 - 30', ['6','6','6.5','7','5.5','5.5','6.5']],
  ['OBS_H3', '2026-10-04', 'Marseille Nord', 'Gardanne', '22 - 24', ['5.5','7','6','7.5','5.5','6.5','6']]
].forEach(([id, date, dom, ext, score, n]) => {
  db.Observations.push({
    id, date_match: date, competition: 'Championnat -17 Excellence', lieu: '', equipe_dom: dom, equipe_ext: ext,
    classement_dom: '', classement_ext: '', score, binome_id: 'BIN1', observateur_id: 'U2',
    note_A1: n[0], comm_A1: '', note_A2: n[1], comm_A2: '', note_B1: n[2], comm_B1: '', note_B2: n[3], comm_B2: '',
    note_C1: n[4], comm_C1: '', note_C2: n[5], comm_C2: '', note_D1: n[6], comm_D1: '',
    difficulte_niveau: 'Normal', difficulte_sources: '', remarques_jaj1: '', remarques_jaj2: '',
    points_forts: '', axes_amelioration: '', conclusion: '', statut: 'PUBLIE', video_url: ''
  });
});

function requireRole(token, roles) {
  const user = sessions.get(token);
  if (!user) throw new Error('Session expirée ou non authentifiée.');
  if (roles && !roles.includes(user.role)) throw new Error('Accès refusé : droits insuffisants.');
  return user;
}

const handlers = {
  login(email, password) {
    const clean = String(email || '').trim().toLowerCase();
    const u = db.Utilisateurs.find(x => x.email.toLowerCase() === clean);
    if (!u) return { success: false, message: 'Identifiants invalides.' };
    if (String(u.actif).toUpperCase() !== 'TRUE') return { success: false, message: 'Compte désactivé.' };
    if (hashPassword(String(password), u.salt) !== u.password_hash) return { success: false, message: 'Identifiants invalides.' };
    const userPublic = { id: u.id, email: u.email, role: u.role, jaj_id: u.jaj_id || '', nom_affiche: u.nom_affiche || u.email };
    const token = crypto.randomUUID();
    sessions.set(token, userPublic);
    return { success: true, token, user: userPublic };
  },
  logout(token) {
    sessions.delete(token);
    return { success: true };
  },
  getSession(token) {
    const user = sessions.get(token);
    return user ? { authenticated: true, user } : { authenticated: false };
  },
  getDashboardData(token) {
    const user = requireRole(token, ['ADMIN', 'OBSERVATEUR', 'JAJ']);
    let jajes = [...db.JAJ];
    let binomes = [...db.Binomes];
    let observations = [...db.Observations];
    let faits_marquants = [...db.Faits_Marquants];
    let tests_physiques = [...db.Tests_Physiques];
    let stages = [...db.Stages];

    const jajes_noms_map = {};
    db.JAJ.forEach(j => {
      jajes_noms_map[j.id] = (j.prenom ? j.prenom + ' ' : '') + (j.nom || j.id);
    });

    if (user.role === 'JAJ') {
      binomes = binomes.filter(b => b.jaj_1_id === user.jaj_id || b.jaj_2_id === user.jaj_id);
      const bIds = binomes.map(b => b.id);
      const activePartnerIds = new Set(user.jaj_id ? [user.jaj_id] : []);
      binomes.forEach(b => {
        if (String(b.actif).toUpperCase() !== 'FALSE') {
          if (b.jaj_1_id) activePartnerIds.add(b.jaj_1_id);
          if (b.jaj_2_id) activePartnerIds.add(b.jaj_2_id);
        }
      });
      jajes = jajes.filter(j => activePartnerIds.has(j.id));
      observations = observations.filter(o => o.statut === 'PUBLIE' && bIds.includes(o.binome_id));
      const obsIds = observations.map(o => o.id);
      faits_marquants = faits_marquants.filter(f => obsIds.includes(f.observation_id));
      tests_physiques = tests_physiques.filter(t => activePartnerIds.has(t.jaj_id));
      stages = stages.filter(s => {
        const parts = String(s.jaj_ids || '').split(',').map(x => x.trim());
        return Boolean(user.jaj_id && parts.includes(user.jaj_id));
      });
    } else if (user.role === 'OBSERVATEUR') {
      observations = observations.filter(o => o.statut === 'PUBLIE' || o.observateur_id === user.id);
      const visibleObsIds = observations.map(o => o.id);
      faits_marquants = faits_marquants.filter(f => visibleObsIds.includes(f.observation_id));
    }

    const observateurs_map = {};
    db.Utilisateurs.forEach(u => {
      if (u.role === 'ADMIN' || u.role === 'OBSERVATEUR') {
        observateurs_map[u.id] = u.nom_affiche || u.email;
      }
    });

    const res = { user, jajes, jajes_noms_map, binomes, observations, faits_marquants, tests_physiques, stages, config: db.Config, observateurs_map };
    if (user.role === 'ADMIN') {
      res.utilisateurs = db.Utilisateurs.map(({ password_hash, salt, ...pub }) => pub);
    }
    return res;
  },
  saveObservation(token, obsData) {
    const user = requireRole(token, ['ADMIN', 'OBSERVATEUR']);
    const id = obsData.id || 'OBS_' + Date.now();
    const idx = db.Observations.findIndex(o => o.id === id);
    if (idx >= 0 && user.role === 'OBSERVATEUR' && db.Observations[idx].observateur_id !== user.id) {
      throw new Error("Accès refusé : vous ne pouvez modifier que vos propres rapports d'observation.");
    }
    const { faits_marquants, ...fields } = obsData;
    const authorId = idx >= 0 ? db.Observations[idx].observateur_id : (obsData.observateur_id || user.id);
    const payload = { ...fields, id, observateur_id: authorId };
    if (idx >= 0) db.Observations[idx] = { ...db.Observations[idx], ...payload };
    else db.Observations.push(payload);

    if (Array.isArray(faits_marquants)) {
      db.Faits_Marquants = db.Faits_Marquants.filter(f => f.observation_id !== id);
      faits_marquants.forEach((f, i) => {
        if (!f || (!String(f.minute || '').trim() && !String(f.description || '').trim())) return;
        db.Faits_Marquants.push({
          id: f.id || ('FM_' + Date.now() + '_' + i),
          observation_id: id,
          minute: String(f.minute || '').trim(),
          description: String(f.description || '').trim(),
          timestamp_video: String(f.timestamp_video || '').trim()
        });
      });
    }
    return { success: true, id };
  },
  savePhysicalTest(token, testData) {
    requireRole(token, ['ADMIN', 'OBSERVATEUR']);
    const id = testData.id || 'TP_' + Date.now();
    const idx = db.Tests_Physiques.findIndex(t => t.id === id);
    const payload = { ...testData, id };
    if (idx >= 0) db.Tests_Physiques[idx] = { ...db.Tests_Physiques[idx], ...payload };
    else db.Tests_Physiques.push(payload);
    return { success: true, id };
  },
  saveStage(token, stageData) {
    requireRole(token, ['ADMIN', 'OBSERVATEUR']);
    const id = stageData.id || 'ST_' + Date.now();
    const idx = db.Stages.findIndex(s => s.id === id);
    const payload = { ...stageData, id };
    if (idx >= 0) db.Stages[idx] = { ...db.Stages[idx], ...payload };
    else db.Stages.push(payload);
    return { success: true, id };
  },
  saveStageImpressions(token, stageId, impressionsText) {
    const user = requireRole(token, ['ADMIN', 'OBSERVATEUR', 'JAJ']);
    const stage = db.Stages.find(s => s.id === stageId);
    if (!stage) throw new Error('Stage introuvable.');
    if (user.role === 'JAJ') {
      const parts = String(stage.jaj_ids || '').split(',').map(x => x.trim());
      if (!user.jaj_id || !parts.includes(user.jaj_id)) {
        throw new Error('Stage non associé à votre profil.');
      }
    }
    stage.impressions_generales = String(impressionsText || '');
    return { success: true, id: stageId };
  },
  adminSaveUser(token, userData) {
    requireRole(token, ['ADMIN']);
    const idx = userData.id ? db.Utilisateurs.findIndex(u => u.id === userData.id) : -1;
    const existing = idx >= 0 ? db.Utilisateurs[idx] : null;
    const id = userData.id || 'U_' + Date.now();
    let salt = existing ? existing.salt : crypto.randomBytes(6).toString('hex');
    let password_hash = existing ? existing.password_hash : '';
    if (userData.password && String(userData.password).trim()) {
      salt = crypto.randomBytes(6).toString('hex');
      password_hash = hashPassword(String(userData.password).trim(), salt);
    } else if (!existing) {
      throw new Error('Mot de passe requis');
    }
    const payload = {
      id, email: String(userData.email).trim().toLowerCase(), password_hash, salt,
      role: userData.role || 'JAJ', jaj_id: userData.jaj_id || '', nom_affiche: userData.nom_affiche || '',
      actif: String(userData.actif).toUpperCase() === 'FALSE' ? 'FALSE' : 'TRUE',
      derniere_connexion: existing ? existing.derniere_connexion : ''
    };
    if (idx >= 0) db.Utilisateurs[idx] = payload;
    else db.Utilisateurs.push(payload);
    return { success: true, id };
  },
  adminSaveJAJ(token, jajData) {
    requireRole(token, ['ADMIN']);
    const id = jajData.id || 'JAJ_' + Date.now();
    const idx = db.JAJ.findIndex(j => j.id === id);
    const payload = {
      ...(idx >= 0 ? db.JAJ[idx] : {}),
      ...jajData,
      id,
      nom: String(jajData.nom || '').toUpperCase(),
      actif: String(jajData.actif).toUpperCase() === 'FALSE' ? 'FALSE' : 'TRUE'
    };
    if (idx >= 0) db.JAJ[idx] = payload;
    else db.JAJ.push(payload);
    return { success: true, id };
  },
  adminSaveBinome(token, binomeData) {
    requireRole(token, ['ADMIN']);
    const id = binomeData.id || 'BIN_' + Date.now();
    const idx = db.Binomes.findIndex(b => b.id === id);
    const payload = {
      ...(idx >= 0 ? db.Binomes[idx] : {}),
      ...binomeData,
      id,
      actif: String(binomeData.actif).toUpperCase() === 'FALSE' ? 'FALSE' : 'TRUE'
    };
    if (idx >= 0) db.Binomes[idx] = payload;
    else db.Binomes.push(payload);
    return { success: true, id };
  }
};

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, 'http://localhost:' + PORT);
  if (req.method === 'GET' && urlObj.pathname === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }
  if (req.method === 'GET' && (urlObj.pathname === '/' || urlObj.pathname === '/index.html')) {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    });
    fs.createReadStream(INDEX_PATH).pipe(res);
    return;
  }
  if (urlObj.pathname.startsWith('/api/')) {
    const fnName = urlObj.pathname.slice(5);
    const jsonHeaders = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    };
    const execute = (args) => {
      try {
        if (!handlers[fnName]) {
          res.writeHead(404, jsonHeaders);
          res.end(JSON.stringify({ error: 'Fonction inconnue: ' + fnName }));
          return;
        }
        const result = handlers[fnName](...args);
        res.writeHead(200, jsonHeaders);
        res.end(JSON.stringify({ result }));
      } catch (err) {
        res.writeHead(400, jsonHeaders);
        res.end(JSON.stringify({ error: err.message }));
      }
    };
    if (req.method === 'GET') {
      const raw = urlObj.searchParams.get('payload') || '[]';
      try { execute(JSON.parse(raw)); } catch (e) { execute([]); }
      return;
    }
    if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const { args = [] } = JSON.parse(body || '{}');
          execute(args);
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: e.message }));
        }
      });
      return;
    }
  }
  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log('Suivi JAJ preview server listening on port ' + PORT);
});

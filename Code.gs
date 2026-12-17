/**
 * Suivi JAJ - Backend Google Apps Script
 * Base de données : Google Sheets
 */

var SPREADSHEET_ID = '10Xeck1hrKLnHifIHmy29hnEHEnf1S21LprYezCaAq3w';
var SESSION_TTL_SECONDS = 21600; // 6 heures

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Suivi JAJ — Passeport Numérique')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

// ============================================================================
// UTILITAIRES BASE DE DONNÉES & SÉCURITÉ
// ============================================================================

function getSpreadsheet_() {
  try {
    var active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {}
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function getSheetData_(sheetName) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return { headers: [], rows: [] };
  var values = sheet.getDataRange().getValues();
  if (values.length === 0) return { headers: [], rows: [] };
  var headers = values[0].map(function(h) { return String(h).trim(); });
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (row.join('').trim() === '') continue;
    var obj = { _rowIndex: i + 1 };
    for (var j = 0; j < headers.length; j++) {
      var val = row[j];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, 'Europe/Paris', 'yyyy-MM-dd');
      }
      obj[headers[j]] = val !== undefined && val !== null ? String(val) : '';
    }
    rows.push(obj);
  }
  return { headers: headers, rows: rows, sheet: sheet };
}

function upsertRow_(sheetName, idField, dataObj) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var parsed = getSheetData_(sheetName);
    var sheet = parsed.sheet;
    var headers = parsed.headers;
    var existing = null;
    for (var i = 0; i < parsed.rows.length; i++) {
      if (parsed.rows[i][idField] && parsed.rows[i][idField] === dataObj[idField]) {
        existing = parsed.rows[i];
        break;
      }
    }
    var rowValues = headers.map(function(h) {
      return dataObj[h] !== undefined && dataObj[h] !== null ? dataObj[h] : (existing ? existing[h] : '');
    });
    if (existing) {
      sheet.getRange(existing._rowIndex, 1, 1, headers.length).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }
    return dataObj;
  } finally {
    lock.releaseLock();
  }
}

function syncObservationFaits_(observationId, faitsList) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var parsed = getSheetData_('Faits_Marquants');
    var sheet = parsed.sheet;
    if (!sheet) return;
    var headers = parsed.headers;
    var toDelete = parsed.rows
      .filter(function(r) { return r.observation_id === observationId; })
      .map(function(r) { return r._rowIndex; })
      .sort(function(a, b) { return b - a; });

    for (var i = 0; i < toDelete.length; i++) {
      sheet.deleteRow(toDelete[i]);
    }

    if (Array.isArray(faitsList)) {
      faitsList.forEach(function(f) {
        if (!f || (!String(f.description || '').trim() && !String(f.minute || '').trim())) return;
        var item = {
          id: f.id || generateId_('FM'),
          observation_id: observationId,
          minute: String(f.minute || '').trim(),
          description: String(f.description || '').trim(),
          timestamp_video: String(f.timestamp_video || '').trim()
        };
        var rowValues = headers.map(function(h) { return item[h] || ''; });
        sheet.appendRow(rowValues);
      });
    }
  } finally {
    lock.releaseLock();
  }
}

function generateId_(prefix) {
  return prefix + '_' + new Date().getTime() + '_' + Math.floor(Math.random() * 1000);
}

function hashPassword_(password, salt) {
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + ':' + password,
    Utilities.Charset.UTF_8
  );
  return raw.map(function(b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function generateSalt_() {
  return Utilities.getUuid().replace(/-/g, '').substring(0, 12);
}

function getSessionUser_(token) {
  if (!token) return null;
  var cached = CacheService.getScriptCache().get('sess_' + token);
  if (!cached) return null;
  try {
    return JSON.parse(cached);
  } catch (e) {
    return null;
  }
}

function requireRole_(token, allowedRoles) {
  var user = getSessionUser_(token);
  if (!user) throw new Error('Session expirée ou non authentifiée. Veuillez vous reconnecter.');
  if (allowedRoles && allowedRoles.indexOf(user.role) === -1) {
    throw new Error('Accès refusé : droits insuffisants.');
  }
  return user;
}

// ============================================================================
// AUTHENTIFICATION
// ============================================================================

function login(email, password) {
  if (!email || !password) {
    return { success: false, message: 'Email et mot de passe requis.' };
  }
  var cleanEmail = String(email).trim().toLowerCase();
  var users = getSheetData_('Utilisateurs').rows;
  var found = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email.trim().toLowerCase() === cleanEmail) {
      found = users[i];
      break;
    }
  }
  if (!found) {
    return { success: false, message: 'Identifiants invalides.' };
  }
  if (String(found.actif).toUpperCase() !== 'TRUE') {
    return { success: false, message: 'Compte désactivé. Contactez un administrateur.' };
  }
  var computed = hashPassword_(String(password), found.salt);
  if (computed !== found.password_hash) {
    return { success: false, message: 'Identifiants invalides.' };
  }

  var userPublic = {
    id: found.id,
    email: found.email,
    role: found.role,
    jaj_id: found.jaj_id || '',
    nom_affiche: found.nom_affiche || found.email
  };

  var token = Utilities.getUuid();
  CacheService.getScriptCache().put('sess_' + token, JSON.stringify(userPublic), SESSION_TTL_SECONDS);

  found.derniere_connexion = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd HH:mm');
  upsertRow_('Utilisateurs', 'id', found);

  return { success: true, token: token, user: userPublic };
}

function logout(token) {
  if (token) {
    CacheService.getScriptCache().remove('sess_' + token);
  }
  return { success: true };
}

function getSession(token) {
  var user = getSessionUser_(token);
  if (!user) return { authenticated: false };
  return { authenticated: true, user: user };
}

// ============================================================================
// LECTURE DES DONNÉES (AVEC CLOISONNEMENT PAR RÔLE & PARTENAIRE DE BINÔME)
// ============================================================================

function getDashboardData(token) {
  var user = requireRole_(token, ['ADMIN', 'OBSERVATEUR', 'JAJ']);

  var allJajes = getSheetData_('JAJ').rows;
  var jajes = allJajes.slice();
  var binomes = getSheetData_('Binomes').rows;
  var observations = getSheetData_('Observations').rows;
  var faits = getSheetData_('Faits_Marquants').rows;
  var tests = getSheetData_('Tests_Physiques').rows;
  var stages = getSheetData_('Stages').rows;
  var configRows = getSheetData_('Config').rows;

  var config = {};
  configRows.forEach(function(r) {
    config[r.cle] = r.valeur;
  });

  var jajesNomsMap = {};
  allJajes.forEach(function(j) {
    jajesNomsMap[j.id] = (j.prenom ? j.prenom + ' ' : '') + (j.nom || j.id);
  });

  if (user.role === 'JAJ') {
    var myBinomes = binomes.filter(function(b) {
      return b.jaj_1_id === user.jaj_id || b.jaj_2_id === user.jaj_id;
    });
    var myBinomeIds = myBinomes.map(function(b) { return b.id; });

    // Un JAJ ne voit sa fiche détaillée + les tests physiques que pour lui-même et son partenaire de binôme ACTIF
    var activePartnerIds = {};
    if (user.jaj_id) activePartnerIds[user.jaj_id] = true;
    myBinomes.forEach(function(b) {
      if (String(b.actif).toUpperCase() !== 'FALSE') {
        if (b.jaj_1_id) activePartnerIds[b.jaj_1_id] = true;
        if (b.jaj_2_id) activePartnerIds[b.jaj_2_id] = true;
      }
    });

    jajes = jajes.filter(function(j) { return !!activePartnerIds[j.id]; });
    binomes = myBinomes;
    observations = observations.filter(function(o) {
      return o.statut === 'PUBLIE' && myBinomeIds.indexOf(o.binome_id) !== -1;
    });
    var obsIds = observations.map(function(o) { return o.id; });
    faits = faits.filter(function(f) { return obsIds.indexOf(f.observation_id) !== -1; });
    tests = tests.filter(function(t) { return !!activePartnerIds[t.jaj_id]; });
    stages = stages.filter(function(s) {
      var participants = String(s.jaj_ids || '').split(',').map(function(x) { return x.trim(); });
      return user.jaj_id && participants.indexOf(user.jaj_id) !== -1;
    });
  } else if (user.role === 'OBSERVATEUR') {
    observations = observations.filter(function(o) {
      return o.statut === 'PUBLIE' || o.observateur_id === user.id;
    });
    var visibleObsIds = observations.map(function(o) { return o.id; });
    faits = faits.filter(function(f) { return visibleObsIds.indexOf(f.observation_id) !== -1; });
  }

  var usersRows = getSheetData_('Utilisateurs').rows;
  var observateursMap = {};
  usersRows.forEach(function(u) {
    if (u.role === 'ADMIN' || u.role === 'OBSERVATEUR') {
      observateursMap[u.id] = u.nom_affiche || u.email;
    }
  });

  var result = {
    user: user,
    jajes: jajes,
    jajes_noms_map: jajesNomsMap,
    binomes: binomes,
    observations: observations,
    faits_marquants: faits,
    tests_physiques: tests,
    stages: stages,
    config: config,
    observateurs_map: observateursMap
  };

  if (user.role === 'ADMIN') {
    var users = usersRows.map(function(u) {
      return {
        id: u.id,
        email: u.email,
        role: u.role,
        jaj_id: u.jaj_id,
        nom_affiche: u.nom_affiche,
        actif: u.actif,
        derniere_connexion: u.derniere_connexion
      };
    });
    result.utilisateurs = users;
  }

  return result;
}

// ============================================================================
// ÉCRITURE OBSERVATIONS / TESTS PHYSIQUES / STAGES
// ============================================================================

function saveObservation(token, obsData) {
  var user = requireRole_(token, ['ADMIN', 'OBSERVATEUR']);
  var existing = null;
  if (obsData.id) {
    var allObs = getSheetData_('Observations').rows;
    for (var i = 0; i < allObs.length; i++) {
      if (allObs[i].id === obsData.id) { existing = allObs[i]; break; }
    }
    if (existing && user.role === 'OBSERVATEUR' && existing.observateur_id !== user.id) {
      throw new Error('Accès refusé : vous ne pouvez modifier que vos propres rapports d\'observation.');
    }
  }
  var isNew = !existing;
  var id = obsData.id || generateId_('OBS');
  var authorId = existing ? existing.observateur_id : (obsData.observateur_id || user.id);
  var payload = {
    id: id,
    date_match: obsData.date_match || '',
    competition: obsData.competition || '',
    lieu: obsData.lieu || '',
    equipe_dom: obsData.equipe_dom || '',
    equipe_ext: obsData.equipe_ext || '',
    classement_dom: obsData.classement_dom || '',
    classement_ext: obsData.classement_ext || '',
    score: obsData.score || '',
    binome_id: obsData.binome_id || '',
    observateur_id: authorId,
    note_A1: obsData.note_A1 || '',
    comm_A1: obsData.comm_A1 || '',
    note_A2: obsData.note_A2 || '',
    comm_A2: obsData.comm_A2 || '',
    note_B1: obsData.note_B1 || '',
    comm_B1: obsData.comm_B1 || '',
    note_B2: obsData.note_B2 || '',
    comm_B2: obsData.comm_B2 || '',
    note_C1: obsData.note_C1 || '',
    comm_C1: obsData.comm_C1 || '',
    note_C2: obsData.note_C2 || '',
    comm_C2: obsData.comm_C2 || '',
    note_D1: obsData.note_D1 || '',
    comm_D1: obsData.comm_D1 || '',
    difficulte_niveau: obsData.difficulte_niveau || 'Normal',
    difficulte_sources: obsData.difficulte_sources || '',
    remarques_jaj1: obsData.remarques_jaj1 || '',
    remarques_jaj2: obsData.remarques_jaj2 || '',
    points_forts: obsData.points_forts || '',
    axes_amelioration: obsData.axes_amelioration || '',
    conclusion: obsData.conclusion || '',
    statut: obsData.statut || 'PUBLIE',
    video_url: obsData.video_url || ''
  };
  upsertRow_('Observations', 'id', payload);

  if (Array.isArray(obsData.faits_marquants)) {
    syncObservationFaits_(id, obsData.faits_marquants);
  }
  return { success: true, id: id, isNew: isNew };
}

function savePhysicalTest(token, testData) {
  requireRole_(token, ['ADMIN', 'OBSERVATEUR']);
  var id = testData.id || generateId_('TP');
  var payload = {
    id: id,
    jaj_id: testData.jaj_id || '',
    date_session: testData.date_session || '',
    bip_test: testData.bip_test || '',
    abdos: testData.abdos || '',
    burpees: testData.burpees || '',
    dorsaux: testData.dorsaux || '',
    sprint_20m_face: testData.sprint_20m_face || '',
    sprint_20m_dos: testData.sprint_20m_dos || '',
    commentaire: testData.commentaire || ''
  };
  upsertRow_('Tests_Physiques', 'id', payload);
  return { success: true, id: id };
}

function saveStage(token, stageData) {
  requireRole_(token, ['ADMIN', 'OBSERVATEUR']);
  var id = stageData.id || generateId_('ST');
  var payload = {
    id: id,
    titre: stageData.titre || '',
    date_debut: stageData.date_debut || '',
    date_fin: stageData.date_fin || '',
    lieu: stageData.lieu || '',
    encadrants: stageData.encadrants || '',
    jaj_ids: stageData.jaj_ids || '',
    impressions_generales: stageData.impressions_generales || '',
    parole_cta: stageData.parole_cta || ''
  };
  upsertRow_('Stages', 'id', payload);
  return { success: true, id: id };
}

// Permet à un JAJ participant (ou Observateur/Admin) de renseigner "Impressions générales sur le stage" (Genially p. 8)
function saveStageImpressions(token, stageId, impressionsText) {
  var user = requireRole_(token, ['ADMIN', 'OBSERVATEUR', 'JAJ']);
  if (!stageId) throw new Error('Stage introuvable.');
  var stages = getSheetData_('Stages').rows;
  var existing = null;
  for (var i = 0; i < stages.length; i++) {
    if (stages[i].id === stageId) { existing = stages[i]; break; }
  }
  if (!existing) throw new Error('Stage introuvable.');

  if (user.role === 'JAJ') {
    var participants = String(existing.jaj_ids || '').split(',').map(function(x) { return x.trim(); });
    if (!user.jaj_id || participants.indexOf(user.jaj_id) === -1) {
      throw new Error('Vous ne pouvez modifier les impressions que sur un stage auquel vous participez.');
    }
  }

  existing.impressions_generales = String(impressionsText || '');
  upsertRow_('Stages', 'id', existing);
  return { success: true, id: stageId };
}

// ============================================================================
// ADMINISTRATION (UNIQUEMENT ADMIN)
// ============================================================================

function adminSaveUser(token, userData) {
  requireRole_(token, ['ADMIN']);
  var users = getSheetData_('Utilisateurs').rows;
  var existing = null;
  if (userData.id) {
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === userData.id) { existing = users[i]; break; }
    }
  }

  var id = userData.id || generateId_('U');
  var salt = existing ? existing.salt : generateSalt_();
  var passwordHash = existing ? existing.password_hash : '';

  if (userData.password && String(userData.password).trim() !== '') {
    salt = generateSalt_();
    passwordHash = hashPassword_(String(userData.password).trim(), salt);
  } else if (!existing) {
    throw new Error('Un mot de passe est requis pour créer un nouvel utilisateur.');
  }

  var payload = {
    id: id,
    email: String(userData.email || '').trim().toLowerCase(),
    password_hash: passwordHash,
    salt: salt,
    role: userData.role || 'JAJ',
    jaj_id: userData.jaj_id || '',
    nom_affiche: userData.nom_affiche || '',
    actif: userData.actif === false || String(userData.actif).toUpperCase() === 'FALSE' ? 'FALSE' : 'TRUE',
    derniere_connexion: existing ? existing.derniere_connexion : ''
  };
  upsertRow_('Utilisateurs', 'id', payload);
  return { success: true, id: id };
}

function adminSaveJAJ(token, jajData) {
  requireRole_(token, ['ADMIN']);
  var id = jajData.id || generateId_('JAJ');
  var payload = {
    id: id,
    nom: String(jajData.nom || '').toUpperCase(),
    prenom: jajData.prenom || '',
    date_naissance: jajData.date_naissance || '',
    categorie: jajData.categorie || '',
    club: jajData.club || '',
    numero_licence: jajData.numero_licence || '',
    grade: jajData.grade || '',
    photo_url: jajData.photo_url || '',
    actif: jajData.actif === false || String(jajData.actif).toUpperCase() === 'FALSE' ? 'FALSE' : 'TRUE'
  };
  upsertRow_('JAJ', 'id', payload);
  return { success: true, id: id };
}

function adminSaveBinome(token, binomeData) {
  requireRole_(token, ['ADMIN']);
  var id = binomeData.id || generateId_('BIN');
  var payload = {
    id: id,
    saison: binomeData.saison || '2026-2027',
    nom_binome: binomeData.nom_binome || '',
    jaj_1_id: binomeData.jaj_1_id || '',
    jaj_2_id: binomeData.jaj_2_id || '',
    actif: binomeData.actif === false || String(binomeData.actif).toUpperCase() === 'FALSE' ? 'FALSE' : 'TRUE'
  };
  upsertRow_('Binomes', 'id', payload);
  return { success: true, id: id };
}

import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "prisma", "genealogy.db");
console.log(`📂 Base de données : ${dbPath}`);

const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Créer les tables si elles n'existent pas
db.exec(`
  CREATE TABLE IF NOT EXISTS Person (
    id TEXT PRIMARY KEY,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    birthName TEXT,
    gender TEXT NOT NULL DEFAULT 'UNKNOWN',
    birthDate TEXT,
    birthPlace TEXT,
    deathDate TEXT,
    deathPlace TEXT,
    profession TEXT,
    notes TEXT,
    photoUrl TEXT,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS Family (
    id TEXT PRIMARY KEY,
    husbandId TEXT,
    wifeId TEXT,
    marriageDate TEXT,
    marriagePlace TEXT,
    divorceDate TEXT,
    unionType TEXT NOT NULL DEFAULT 'MARRIAGE',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (husbandId) REFERENCES Person(id) ON DELETE SET NULL,
    FOREIGN KEY (wifeId) REFERENCES Person(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS FamilyChild (
    id TEXT PRIMARY KEY,
    familyId TEXT NOT NULL,
    personId TEXT NOT NULL,
    birthOrder INTEGER NOT NULL DEFAULT 0,
    childType TEXT NOT NULL DEFAULT 'BIOLOGICAL',
    FOREIGN KEY (familyId) REFERENCES Family(id) ON DELETE CASCADE,
    FOREIGN KEY (personId) REFERENCES Person(id) ON DELETE CASCADE,
    UNIQUE(familyId, personId)
  );

  CREATE TABLE IF NOT EXISTS Event (
    id TEXT PRIMARY KEY,
    personId TEXT NOT NULL,
    type TEXT NOT NULL,
    date TEXT,
    place TEXT,
    description TEXT,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (personId) REFERENCES Person(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS Source (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT,
    date TEXT,
    repository TEXT,
    url TEXT,
    filePath TEXT,
    notes TEXT,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log("✅ Tables créées / vérifiées");

// Générateur d'ID unique
function cuid(): string {
  return (
    "c" +
    Math.random().toString(36).substring(2, 15) +
    Date.now().toString(36)
  );
}

// Nettoyage complet
db.exec("DELETE FROM FamilyChild");
db.exec("DELETE FROM Event");
db.exec("DELETE FROM Family");
db.exec("DELETE FROM Person");
db.exec("DELETE FROM Source");

const now = new Date().toISOString();

// Prepared statements
const insertPerson = db.prepare(`
  INSERT INTO Person (id, firstName, lastName, birthName, gender, birthDate, birthPlace, deathDate, deathPlace, profession, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertFamily = db.prepare(`
  INSERT INTO Family (id, husbandId, wifeId, marriageDate, marriagePlace, unionType, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertChild = db.prepare(`
  INSERT INTO FamilyChild (id, familyId, personId, birthOrder, childType)
  VALUES (?, ?, ?, ?, ?)
`);

const insertEvent = db.prepare(`
  INSERT INTO Event (id, personId, type, date, place, description, createdAt)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

// ============================================
// IDs stables
// ============================================
const ids = {
  jeanBaptiste: cuid(),
  marieJeanne: cuid(),
  pierre: cuid(),
  marguerite: cuid(),
  augusteRoux: cuid(),
  louiseFabre: cuid(),
  jean: cuid(),
  henriette: cuid(),
  michel: cuid(),
  francoise: cuid(),
  catherine: cuid(),
  philippe: cuid(),
  sophie: cuid(),
};

const familyIds = {
  f1: cuid(),
  f2: cuid(),
  f3: cuid(),
  f4: cuid(),
  f5: cuid(),
};

// ============================================
// INSERTION EN TRANSACTION (rapide et atomique)
// ============================================
const seedAll = db.transaction(() => {
  // --- PERSONNES ---
  // Génération 1 : Arrière-grands-parents
  insertPerson.run(ids.jeanBaptiste, "Jean-Baptiste", "DUPONT", null, "MALE", "1840-03-15", "Lyon, Rhône", "1910-11-22", "Lyon, Rhône", "Cantonnier", now, now);
  insertPerson.run(ids.marieJeanne, "Marie-Jeanne", "MARTIN", "MARTIN", "FEMALE", "1845-07-08", "Villeurbanne, Rhône", "1915-01-30", "Lyon, Rhône", "Couturière", now, now);

  // Génération 2 : Grands-parents
  insertPerson.run(ids.pierre, "Pierre", "DUPONT", null, "MALE", "1870-05-12", "Lyon, Rhône", "1940-08-03", "Saint-Étienne, Loire", "Menuisier", now, now);
  insertPerson.run(ids.marguerite, "Marguerite", "BERNARD", "BERNARD", "FEMALE", "1875-12-25", "Grenoble, Isère", "1950-04-17", "Saint-Étienne, Loire", "Institutrice", now, now);
  insertPerson.run(ids.augusteRoux, "Auguste", "ROUX", null, "MALE", "1868-09-01", "Marseille, Bouches-du-Rhône", "1935-06-20", "Marseille, Bouches-du-Rhône", "Forgeron", now, now);
  insertPerson.run(ids.louiseFabre, "Louise", "FABRE", "FABRE", "FEMALE", "1872-02-14", "Aix-en-Provence, Bouches-du-Rhône", "1945-09-10", "Marseille, Bouches-du-Rhône", null, now, now);

  // Génération 3 : Parents
  insertPerson.run(ids.jean, "Jean", "DUPONT", null, "MALE", "1900-01-20", "Saint-Étienne, Loire", "1975-12-05", "Paris", "Comptable", now, now);
  insertPerson.run(ids.henriette, "Henriette", "ROUX", "ROUX", "FEMALE", "1905-06-30", "Marseille, Bouches-du-Rhône", "1980-03-12", "Paris", "Secrétaire", now, now);

  // Génération 4 : Personne racine + fratrie
  insertPerson.run(ids.michel, "Michel", "DUPONT", null, "MALE", "1935-04-10", "Paris", "2010-07-25", "Paris", "Ingénieur", now, now);
  insertPerson.run(ids.francoise, "Françoise", "DUPONT", null, "FEMALE", "1938-11-03", "Paris", null, null, "Infirmière", now, now);
  insertPerson.run(ids.catherine, "Catherine", "MOREAU", "MOREAU", "FEMALE", "1940-08-22", "Bordeaux, Gironde", null, null, "Professeure", now, now);

  // Génération 5 : Enfants
  insertPerson.run(ids.philippe, "Philippe", "DUPONT", null, "MALE", "1965-02-14", "Paris", null, null, "Architecte", now, now);
  insertPerson.run(ids.sophie, "Sophie", "DUPONT", null, "FEMALE", "1968-09-07", "Paris", null, null, "Médecin", now, now);

  // --- FAMILLES ---
  insertFamily.run(familyIds.f1, ids.jeanBaptiste, ids.marieJeanne, "1865-06-15", "Lyon, Rhône", "MARRIAGE", now, now);
  insertFamily.run(familyIds.f2, ids.augusteRoux, ids.louiseFabre, "1895-04-20", "Marseille, Bouches-du-Rhône", "MARRIAGE", now, now);
  insertFamily.run(familyIds.f3, ids.pierre, ids.marguerite, "1898-09-10", "Saint-Étienne, Loire", "MARRIAGE", now, now);
  insertFamily.run(familyIds.f4, ids.jean, ids.henriette, "1930-05-25", "Paris", "MARRIAGE", now, now);
  insertFamily.run(familyIds.f5, ids.michel, ids.catherine, "1962-07-14", "Paris", "MARRIAGE", now, now);

  // --- ENFANTS ---
  insertChild.run(cuid(), familyIds.f1, ids.pierre, 1, "BIOLOGICAL");
  insertChild.run(cuid(), familyIds.f2, ids.henriette, 1, "BIOLOGICAL");
  insertChild.run(cuid(), familyIds.f3, ids.jean, 1, "BIOLOGICAL");
  insertChild.run(cuid(), familyIds.f4, ids.michel, 1, "BIOLOGICAL");
  insertChild.run(cuid(), familyIds.f4, ids.francoise, 2, "BIOLOGICAL");
  insertChild.run(cuid(), familyIds.f5, ids.philippe, 1, "BIOLOGICAL");
  insertChild.run(cuid(), familyIds.f5, ids.sophie, 2, "BIOLOGICAL");

  // --- ÉVÉNEMENTS ---
  insertEvent.run(cuid(), ids.jean, "MILITARY", "1918", "Verdun", "Service militaire pendant la Première Guerre mondiale", now);
  insertEvent.run(cuid(), ids.jean, "RESIDENCE", "1925", "Paris", "Installation à Paris pour le travail", now);
  insertEvent.run(cuid(), ids.michel, "EDUCATION", "1957", "Paris", "Diplôme d'ingénieur de l'École Centrale", now);
  insertEvent.run(cuid(), ids.philippe, "EDUCATION", "1988", "Paris", "Diplôme d'architecte", now);
});

// Exécuter la transaction
seedAll();

// Vérification
const counts = {
  persons: (db.prepare("SELECT COUNT(*) as c FROM Person").get() as { c: number }).c,
  families: (db.prepare("SELECT COUNT(*) as c FROM Family").get() as { c: number }).c,
  children: (db.prepare("SELECT COUNT(*) as c FROM FamilyChild").get() as { c: number }).c,
  events: (db.prepare("SELECT COUNT(*) as c FROM Event").get() as { c: number }).c,
};

console.log("\n✅ Seed terminé !");
console.log(`   ${counts.persons} personnes`);
console.log(`   ${counts.families} familles`);
console.log(`   ${counts.children} liens enfants`);
console.log(`   ${counts.events} événements`);

db.close();
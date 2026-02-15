import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "prisma", "genealogy.db");
console.log(`📂 Base de données : ${dbPath}`);

const db = new Database(dbPath);

// Activer les clés étrangères
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Créer les tables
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

console.log("✅ Tables créées");

// Fonction pour générer un ID unique
function cuid(): string {
  return "c" + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

// Nettoyage
db.exec("DELETE FROM FamilyChild");
db.exec("DELETE FROM Event");
db.exec("DELETE FROM Family");
db.exec("DELETE FROM Person");
db.exec("DELETE FROM Source");

const now = new Date().toISOString();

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
// PERSONNES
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

const people = [
  [ids.jeanBaptiste, "Jean-Baptiste", "DUPONT", null, "MALE", "1840-03-15", "Lyon, Rhône", "1910-11-22", "Lyon, Rhône", "Cantonnier"],
  [ids.marieJeanne, "Marie-Jeanne", "MARTIN", "MARTIN", "FEMALE", "1845-07-08", "Villeurbanne, Rhône", "1915-01-30", "Lyon, Rhône", "Couturière"],
  [ids.pierre, "Pierre", "DUPONT", null, "MALE", "1870-05-12", "Lyon, Rhône", "1940-08-03", "Saint-Étienne, Loire", "Menuisier"],
  [ids.marguerite, "Marguerite", "BERNARD", "BERNARD", "FEMALE", "1875-12-25", "Grenoble, Isère", "1950-04-17", "Saint-Étienne, Loire", "Institutrice"],
  [ids.augusteRoux, "Auguste", "ROUX", null, "MALE", "1868-09-01", "Marseille, Bouches-du-Rhône", "1935-06-20", "Marseille, Bouches-du-Rhône", "Forgeron"],
  [ids.louiseFabre, "Louise", "FABRE", "FABRE", "FEMALE", "1872-02-14", "Aix-en-Provence, Bouches-du-Rhône", "1945-09-10", "Marseille, Bouches-du-Rhône", null],
  [ids.jean, "Jean", "DUPONT", null, "MALE", "1900-01-20", "Saint-Étienne, Loire", "1975-12-05", "Paris", "Comptable"],
  [ids.henriette, "Henriette", "ROUX", "ROUX", "FEMALE", "1905-06-30", "Marseille, Bouches-du-Rhône", "1980-03-12", "Paris", "Secrétaire"],
  [ids.michel, "Michel", "DUPONT", null, "MALE", "1935-04-10", "Paris", "2010-07-25", "Paris", "Ingénieur"],
  [ids.francoise, "Françoise", "DUPONT", null, "FEMALE", "1938-11-03", "Paris", null, null, "Infirmière"],
  [ids.catherine, "Catherine", "MOREAU", "MOREAU", "FEMALE", "1940-08-22", "Bordeaux, Gironde", null, null, "Professeure"],
  [ids.philippe, "Philippe", "DUPONT", null, "MALE", "1965-02-14", "Paris", null, null, "Architecte"],
  [ids.sophie, "Sophie", "DUPONT", null, "FEMALE", "1968-09-07", "Paris", null, null, "Médecin"],
];

const insertMany = db.transaction(() => {
  for (const p of people) {
    insertPerson.run(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9], now, now);
  }
});
insertMany();
console.log(`   ${people.length} personnes créées`);

// ============================================
// FAMILLES
// ============================================
const familyIds = {
  f1: cuid(),
  f2: cuid(),
  f3: cuid(),
  f4: cuid(),
  f5: cuid(),
};

const families = [
  [familyIds.f1, ids.jeanBaptiste, ids.marieJeanne, "1865-06-15", "Lyon, Rhône", "MARRIAGE"],
  [familyIds.f2, ids.augusteRoux, ids.louiseFabre, "1895-04-20", "Marseille, Bouches-du-Rhône", "MARRIAGE"],
  [familyIds.f3, ids.pierre, ids.marguerite, "1898-09-10", "Saint-Étienne, Loire", "MARRIAGE"],
  [familyIds.f4, ids.jean, ids.henriette, "1930-05-25", "Paris", "MARRIAGE"],
  [familyIds.f5, ids.michel, ids.catherine, "1962-07-14", "Paris", "MARRIAGE"],
];

const insertFamilies = db.transaction(() => {
  for (const f of families) {
    insertFamily.run(f[0], f[1], f[2], f[3], f[4], f[5], now, now);
  }
});
insertFamilies();
console.log(`   ${families.length} familles créées`);

// ============================================
// ENFANTS
// ============================================
const children = [
  [cuid(), familyIds.f1, ids.pierre, 1, "BIOLOGICAL"],
  [cuid(), familyIds.f2, ids.henriette, 1, "BIOLOGICAL"],
  [cuid(), familyIds.f3, ids.jean, 1, "BIOLOGICAL"],
  [cuid(), familyIds.f4, ids.michel, 1, "BIOLOGICAL"],
  [cuid(), familyIds.f4, ids.francoise, 2, "BIOLOGICAL"],
  [cuid(), familyIds.f5, ids.philippe, 1, "BIOLOGICAL"],
  [cuid(), familyIds.f5, ids.sophie, 2, "BIOLOGICAL"],
];

const insertChildren = db.transaction(() => {
  for (const c of children) {
    insertChild.run(c[0], c[1], c[2], c[3], c[4]);
  }
});
insertChildren();
console.log(`   ${children.length} liens enfants créés`);

// ============================================
// ÉVÉNEMENTS
// ============================================
const events = [
  [cuid(), ids.jean, "MILITARY", "1918", "Verdun", "Service militaire pendant la Première Guerre mondiale"],
  [cuid(), ids.jean, "RESIDENCE", "1925", "Paris", "Installation à Paris pour le travail"],
  [cuid(), ids.michel, "EDUCATION", "1957", "Paris", "Diplôme d'ingénieur de l'École Centrale"],
  [cuid(), ids.philippe, "EDUCATION", "1988", "Paris", "Diplôme d'architecte"],
];

const insertEvents = db.transaction(() => {
  for (const e of events) {
    insertEvent.run(e[0], e[1], e[2], e[3], e[4], e[5], now);
  }
});
insertEvents();
console.log(`   ${events.length} événements créés`);

// Vérification
const personCount = db.prepare("SELECT COUNT(*) as count FROM Person").get() as { count: number };
const familyCount = db.prepare("SELECT COUNT(*) as count FROM Family").get() as { count: number };
const childCount = db.prepare("SELECT COUNT(*) as count FROM FamilyChild").get() as { count: number };
const eventCount = db.prepare("SELECT COUNT(*) as count FROM Event").get() as { count: number };

console.log("\n✅ Seed terminé !");
console.log(`   ${personCount.count} personnes en base`);
console.log(`   ${familyCount.count} familles en base`);
console.log(`   ${childCount.count} liens enfants en base`);
console.log(`   ${eventCount.count} événements en base`);

db.close();
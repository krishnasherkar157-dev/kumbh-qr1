const path = require("path");
const Database = require("better-sqlite3");

const dbPath = process.env.DB_PATH || path.join(__dirname, "../../data.sqlite");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("synchronous = NORMAL");

db.exec(`
CREATE TABLE IF NOT EXISTS pilgrims (
  uid TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  dob TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tokens (
  token TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  name TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  scanned INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (uid) REFERENCES pilgrims(uid)
);

CREATE TABLE IF NOT EXISTS scan_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL,
  name TEXT NOT NULL,
  timestamp INTEGER NOT NULL
);
`);

// function insertDummyData() {
//   const names = [
//     "Ram Kumar", "Sita Devi", "Krishna Patel", "Radha Singh", "Shiv Sharma",
//     "Parvati Gupta", "Ganesh Verma", "Lakshmi Yadav", "Hanuman Das", "Saraswati Jha"
//   ];
  
//   const generateUID = (index) => `P${String(index).padStart(4, '0')}`;
//   const generateToken = (index) => `TK${String(index).padStart(4, '0')}`;
//   const generateDOB = () => {
//     const start = new Date(1950, 0, 1);
//     const end = new Date(2000, 11, 31);
//     return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
//       .toISOString().split('T')[0];
//   };

//   // Insert 50 pilgrims and tokens
//   for (let i = 1; i <= 50; i++) {
//     const uid = generateUID(i);
//     const name = names[Math.floor(Math.random() * names.length)];
//     const dob = generateDOB();
//     const token = generateToken(i);
//     const timestamp = Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000); // Random time in last 30 days
//     const scanned = Math.random() > 0.5 ? 1 : 0; // Randomly mark some as scanned

//     // Insert pilgrim
//     db.prepare(`INSERT INTO pilgrims(uid,name,dob) VALUES(?,?,?)`).run(uid, name, dob);

//     // Insert token
//     db.prepare(`INSERT INTO tokens(token,uid,name,timestamp,scanned) VALUES(?,?,?,?,?)`).run(
//       token, uid, name, timestamp, scanned
//     );

//     // Add scan log for scanned tokens
//     if (scanned) {
//       db.prepare(`INSERT INTO scan_logs(token,name,timestamp) VALUES(?,?,?)`).run(
//         token, name, timestamp + 1000 // Add 1 second to scan time
//       );
//     }
//   }

//   console.log('Inserted 50 dummy records');
// }

// insertDummyData();

module.exports = {
  upsertPilgrim: (uid, name, dob) => {
    const stmt = db.prepare(`INSERT INTO pilgrims(uid,name,dob) VALUES(?,?,?)
      ON CONFLICT(uid) DO UPDATE SET name=excluded.name, dob=excluded.dob`);
    stmt.run(uid, name, dob);
  },
  createToken: (token, uid, name, timestamp) => {
    const stmt = db.prepare(`INSERT INTO tokens(token,uid,name,timestamp,scanned) VALUES(?,?,?,?,0)`);
    stmt.run(token, uid, name, timestamp);
  },
  markScanned: (token) => {
    const stmt = db.prepare(`UPDATE tokens SET scanned=1 WHERE token=? AND scanned=0`);
    return stmt.run(token);
  },
  getToken: (token) => {
    return db.prepare(`SELECT * FROM tokens WHERE token=?`).get(token);
  },
  getAllTokens: () => {
    return db.prepare(`SELECT * FROM tokens ORDER BY timestamp DESC`).all();
  },
  getTokensByScanned: (scanned) => {
    return db.prepare(`SELECT * FROM tokens WHERE scanned=? ORDER BY timestamp DESC`).all(scanned ? 1 : 0);
  },
  addScanLog: (token, name, timestamp) => {
    db.prepare(`INSERT INTO scan_logs(token,name,timestamp) VALUES(?,?,?)`).run(token, name, timestamp);
  },
  getScanLogs: () => {
    return db.prepare(`SELECT * FROM scan_logs ORDER BY timestamp DESC`).all();
  },
  pilgrimExists: (uid) => {
    const row = db.prepare(`SELECT 1 FROM pilgrims WHERE uid=?`).get(uid);
    return !!row;
  },
  getPilgrimByUid: (uid) => {
    return db.prepare(`SELECT * FROM pilgrims WHERE uid=?`).get(uid);
  },
  getPilgrimByName: (name) => {
    return db.prepare(`SELECT * FROM pilgrims WHERE name = ? COLLATE NOCASE`).get(name);
  },
  getPilgrimName: (uid) => {
    const row = db.prepare(`SELECT name FROM pilgrims WHERE uid=?`).get(uid);
    return row ? row.name : undefined;
  },
  countPilgrims: () => {
    const row = db.prepare(`SELECT COUNT(1) as c FROM pilgrims`).get();
    return row ? row.c : 0;
  },
  insertPilgrim: (uid, name, dob) => {
    db.prepare(`INSERT OR IGNORE INTO pilgrims(uid,name,dob) VALUES(?,?,?)`).run(uid, name, dob);
  },
  getPilgrims: (limit) => {
    return db.prepare(`SELECT uid, name, dob FROM pilgrims ORDER BY uid LIMIT ?`).all(limit || 20);
  },
  countTokens: () => {
    const row = db.prepare(`SELECT COUNT(1) as c FROM tokens`).get();
    return row ? row.c : 0;
  },
  resetAll: () => {
    db.exec(`DELETE FROM scan_logs; DELETE FROM tokens; DELETE FROM pilgrims; VACUUM;`);
  }
};




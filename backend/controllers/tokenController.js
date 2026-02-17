const db = require("../models/db");

exports.dbCreateToken = async (aadhaarId, name, dob) => {
  const uidStr = String(aadhaarId || "").replace(/\D/g, "");
  if (uidStr.length !== 12) {
    return { error: "Invalid Aadhaar ID" };
  }
  // If pilgrim doesn't exist and we have details, create it
  if (!db.pilgrimExists(uidStr)) {
    if (!name || !dob) return { error: "Invalid Aadhaar ID" };
    db.upsertPilgrim(uidStr, name, dob);
  }
  const token = "TKN-" + Math.floor(Math.random() * 1000000);
  const timestamp = Date.now();
  const pilgrimName = db.getPilgrimName(uidStr) || "";
  db.createToken(token, uidStr, pilgrimName, timestamp);
  return { token };
};

exports.dbScanToken = (token) => {
  if (!token) return { error: "Token missing" };
  const t = db.getToken(token);
  if (!t) return { error: "Token not found" };
  if (t.scanned) return { error: "Token already scanned" };
  db.markScanned(token);
  db.addScanLog(token, t.name, Date.now());
  return { name: t.name };
};

exports.dbListTokens = () => db.getAllTokens();
exports.dbListScanLogs = () => db.getScanLogs();



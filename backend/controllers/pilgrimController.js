const db = require("../models/db");

exports.registerPilgrim = (req, res) => {
  const { name, dob, uid } = req.body;
  if (!name || !dob || !uid) {
    return res.status(400).json({ error: "Missing fields" });
  }
  const uidStr = String(uid).replace(/\D/g, "");
  if (uidStr.length !== 12) {
    return res.status(400).json({ error: "Aadhaar must be exactly 12 digits" });
  }
  const dobPattern = /^\d{4}-\d{2}-\d{2}$/;
  if (!dobPattern.test(String(dob))) {
    return res.status(400).json({ error: "DOB must be in YYYY-MM-DD format" });
  }
  const date = new Date(dob);
  if (Number.isNaN(date.getTime())) {
    return res.status(400).json({ error: "DOB is not a valid date" });
  }
  const today = new Date();
  if (date > new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
    return res.status(400).json({ error: "DOB cannot be in the future" });
  }
  // Reject duplicates by UID or by Name (case-insensitive)
  if (db.getPilgrimByUid(uidStr)) {
    return res.status(409).json({ error: "Aadhaar UID already registered" });
  }
  if (db.getPilgrimByName(name)) {
    return res.status(409).json({ error: "Name already registered" });
  }

  db.upsertPilgrim(uidStr, name, dob);
  res.json({ maskedName: name });
};



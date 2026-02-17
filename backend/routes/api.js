const express = require("express");
const router = express.Router();
const QRCode = require("qrcode");
const { registerPilgrim } = require("../controllers/pilgrimController");
const { dbCreateToken, dbScanToken, dbListTokens, dbListScanLogs } = require("../controllers/tokenController");
const db = require("../models/db");

// Register pilgrim
router.post("/register", registerPilgrim);

// Generate token
router.post("/generate-token", async (req, res) => {
  const { aadhaarId, name, dob } = req.body;
  const result = await dbCreateToken(aadhaarId, name, dob);
  if (result.error) return res.status(400).json({ error: result.error });
  const { token } = result;
  const qrImage = await QRCode.toDataURL(token);
  return res.json({ token, qrImage });
});

// Scan token
router.post("/scan", (req, res) => {
  const { token } = req.body;
  const result = dbScanToken(token);
  if (result.error) {
    const status = result.error === "Token not found" ? 404 : 400;
    return res.status(status).json({ error: result.error });
  }
  return res.json({ message: "Token scanned successfully", name: result.name });
});

// Lists
router.get("/tokens", (req, res) => res.json(dbListTokens()));
router.get("/scan-logs", (req, res) => res.json(dbListScanLogs()));

// Split tokens
router.get("/tokens/unscanned", (req, res) => res.json(db.getTokensByScanned(false)));
router.get("/tokens/scanned", (req, res) => res.json(db.getTokensByScanned(true)));

// Token detail
router.get("/token/:token", (req, res) => {
  const t = db.getToken(req.params.token);
  if (!t) return res.status(404).json({ error: "Token not found" });
  res.json(t);
});

// Admin: reset and reseed (development only)
router.post("/admin/reseed", (req, res) => {
  try {
    db.resetAll();
    res.json({ message: "Database cleared. Restart the server to auto-seed." });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

module.exports = router;



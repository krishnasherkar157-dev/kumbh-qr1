require("dotenv").config();
const express = require("express");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const bodyParser = require("body-parser");

const apiRoutes = require("./backend/routes/api");
const db = require("./backend/models/db");

const app = express();
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "default-src": ["'self'"],
      "script-src": ["'self'"],
      "style-src": ["'self'", "https://cdn.jsdelivr.net", "https://fonts.googleapis.com"],
      "img-src": ["'self'", "data:"],
      "connect-src": ["'self'", "https://cdn.jsdelivr.net"],
      "font-src": ["'self'", "https://fonts.googleapis.com", "https://fonts.gstatic.com"],
      "frame-ancestors": ["'self'"]
    }
  }
}));
app.use(bodyParser.json({ limit: '50kb' }));
const limiter = rateLimit({ windowMs: 60 * 1000, max: 60 });
app.use(limiter);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

// Page routes (render views)
app.get("/", (req, res) => res.render("index.ejs"));
app.get("/consent", (req, res) => {
  const { name, dob, uid } = req.query;
  if (!name || !dob || !uid) return res.redirect("/");
  res.render("consent.ejs", { aadhaarData: { name, dob, uid } });
});
app.get("/token", (req, res) => {
  const { aadhaarId } = req.query;
  if (!aadhaarId) return res.redirect("/");
  res.render("token.ejs", { aadhaarData: { uid: aadhaarId } });
});
app.get("/dashboard", (req, res) => res.render("dashboard.ejs"));

// API routes
app.use("/api", apiRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

// Seed 100 dummy pilgrims if none exist
(function seedIfEmpty(){
  try {
    // Seed pilgrims if none, and also one token per first 10 pilgrims if no tokens
    if (db.countPilgrims() === 0) {
      const today = new Date();
      for (let i = 1; i <= 100; i++) {
        const uid = String(100000000000 + i).slice(0,12);
        const dob = `${today.getFullYear()-20 - (i%30)}-0${(i%9)+1}-1${i%9}`;
        const name = `Pilgrim ${i}`;
        db.insertPilgrim(uid, name, dob);
      }
      console.log('Seeded 100 dummy pilgrims');
    }
    if (db.countTokens() === 0) {
      const sample = db.getPilgrims(10);
      const now = Date.now();
      for (const [idx, p] of sample.entries()) {
        const token = `TKN-${100000 + idx}`;
        db.createToken(token, p.uid, p.name, now - idx * 60000);
      }
      console.log('Seeded 10 dummy tokens');
    }
  } catch (e) {
    console.error('Seeding error:', e);
  }
})();



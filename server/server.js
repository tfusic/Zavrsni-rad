const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const bodyParser = require("body-parser");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use("/uploads", express.static("uploads"));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadDir = "uploads/";

    if (req.path === "/api/plan_prehrane_upload") {
      uploadDir += "prehrana/";
    } else if (req.path === "/api/plan_treninga_upload") {
      uploadDir += "trening/";
    }

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "fitnes_centar",
});

console.log("Pool kreiran, server može startati");

//------------------------------------------------------------------------------------------- LOGIN -----------------------------------------------------------------------------------------------------------
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const [results] = await db.query(
      "SELECT * FROM korisnik WHERE email = ? AND lozinka = ?",
      [email, password]
    );

    if (results.length === 0)
      return res.status(401).json({ error: "Pogrešni podaci" });

    const user = results[0];

    if (user.UlogaID === 1) {
      return res.json({
        id: user.id,
        email: user.email,
        ime: user.ime,
        prezime: user.prezime,
        lozinka: user.lozinka,
        role: "voditelj",
      });
    }

    const [clanarinaResults] = await db.query(
      "SELECT * FROM clanarina WHERE korisnikID = ? ORDER BY DatumIsteka DESC LIMIT 1",
      [user.id]
    );

    let clanarinaStatus = "nepostoji";
    let vrstaClanarineID = null;
    let datumKraja = null;

    if (clanarinaResults.length > 0) {
      const clanarina = clanarinaResults[0];
      const danas = new Date();
      datumKraja = new Date(clanarina.DatumIsteka);

      clanarinaStatus = datumKraja >= danas ? "vazeca" : "istekla";
      vrstaClanarineID = clanarina.VrstaClanarineID;

      console.log("Datum danas:", danas.toISOString().split("T")[0]);
      console.log(
        "Datum isteka članarine:",
        datumKraja.toISOString().split("T")[0]
      );
      console.log("Status članarine:", clanarinaStatus);
      console.log("Vrsta članarine:", vrstaClanarineID);
    }

    res.json({
      id: user.id,
      email: user.email,
      ime: user.ime,
      lozinka: user.lozinka,
      prezime: user.prezime,
      role: "korisnik",
      clanarina: {
        datumIsteka: datumKraja,
        status: clanarinaStatus,
        vrstaClanarineID: vrstaClanarineID,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

//------------------------------------------------------------------------------------------- OBNOVA CLANARINE -----------------------------------------------------------------------------------------------------------
app.post("/api/obnovi-clanarinu", async (req, res) => {
  const { korisnikID, vrstaClanarineID, datumPlacanja, datumIsteka } = req.body;

  try {
    const [result] = await db.query(
      `UPDATE clanarina 
       SET vrstaClanarineID = ?, datumPlacanja = ?, datumIsteka = ?
       WHERE korisnikID = ?`,
      [vrstaClanarineID, datumPlacanja, datumIsteka, korisnikID]
    );

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ error: "Članarina nije pronađena za korisnika" });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška kod obnove članarine" });
  }
});

//------------------------------------------------------------------------------------------- AZURIRANJE PODATAKA -----------------------------------------------------------------------------------------------------------
app.post("/api/korisnik/azuriranje", async (req, res) => {
  const { ime, prezime, email, trenutnaLozinka, korisnikId } = req.body;
  try {
    const [existingUsers] = await db.query(
      "SELECT * FROM korisnik WHERE email = ? && id != ?",
      [email, korisnikId]
    );

    if (existingUsers.length > 0) {
      return res
        .status(400)
        .json({ error: "Korisnik s tim emailom već postoji." });
    }

    try {
      const [result] = await db.query(
        `UPDATE korisnik
       SET ime = ?, prezime = ?, email = ?
       WHERE id = ? AND lozinka = ?`,
        [ime, prezime, email, korisnikId, trenutnaLozinka]
      );

      if (result.affectedRows === 0) {
        return res.status(401).json({ error: "Netočna lozinka" });
      }

      res.json({ success: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Greška kod ažuriranja podataka" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška pri mijenjanju." });
  }
});

//------------------------------------------------------------------------------------------- PROMJENA LOZINKE -----------------------------------------------------------------------------------------------------------
app.post("/api/korisnik/promjena-lozinke", async (req, res) => {
  const { staraLozinka, novaLozinka, potvrdaNoveLozinke, id } = req.body;

  if (!staraLozinka || !novaLozinka || !potvrdaNoveLozinke || !id) {
    return res.status(400).json({ error: "Sva polja su obavezna." });
  }

  if (novaLozinka !== potvrdaNoveLozinke) {
    return res.status(400).json({ error: "Nove lozinke se ne podudaraju." });
  }

  try {
    const [results] = await db.query(
      "SELECT * FROM korisnik WHERE id = ? AND lozinka = ?",
      [id, staraLozinka]
    );

    if (results.length === 0) {
      return res.status(401).json({ error: "Stara lozinka nije ispravna." });
    }

    await db.query("UPDATE korisnik SET lozinka = ? WHERE id = ?", [
      novaLozinka,
      id,
    ]);

    res.json({ success: true, message: "Lozinka uspješno promijenjena." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška kod ažuriranja lozinke." });
  }
});

//------------------------------------------------------------------------------------------- REGISTRACIJA -----------------------------------------------------------------------------------------------------------

app.post("/api/registracija", async (req, res) => {
  const { ime, prezime, email, lozinka, clanarinaTip } = req.body;

  try {
    const [existingUsers] = await db.query(
      "SELECT * FROM korisnik WHERE email = ?",
      [email]
    );

    if (existingUsers.length > 0) {
      return res
        .status(400)
        .json({ error: "Korisnik s tim emailom već postoji." });
    }

    const [result] = await db.query(
      "INSERT INTO korisnik (ime, prezime, email, lozinka, vrstaClanarine, UlogaID) VALUES (?, ?, ?, ?, ?, ?)",
      [ime, prezime, email, lozinka, clanarinaTip, 2]
    );

    const korisnikID = result.insertId;

    const datumPlacanja = new Date();
    const datumIsteka = new Date();
    datumIsteka.setMonth(datumIsteka.getMonth() + 1);

    await db.query(
      "INSERT INTO clanarina (korisnikID, vrstaClanarineID, datumPlacanja, datumIsteka) VALUES (?, ?, ?, ?)",
      [korisnikID, clanarinaTip, datumPlacanja, datumIsteka]
    );

    res.status(201).json({ poruka: "Korisnik i članarina uspješno uneseni." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška pri registraciji." });
  }
});

//------------------------------------------------------------------------------------------- OBROK -----------------------------------------------------------------------------------------------------------
//
// DODAVANJE OBROKA
app.post("/api/obrok", async (req, res) => {
  const {
    korisnikid,
    vrstaObroka,
    datumObroka,
    kalorije,
    proteini,
    masti,
    ugljikohidrati,
  } = req.body;

  console.log("POST /api/obrok dobio:", req.body);
  try {
    const [result] = await db.query(
      `INSERT INTO obrok (korisnikid, vrstaObroka, datumObroka, kalorije, proteini, masti, ugljikohidrati)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        korisnikid,
        vrstaObroka,
        datumObroka,
        kalorije,
        proteini,
        masti,
        ugljikohidrati,
      ]
    );

    console.log("Obrok uspješno unesen s ID:", result.insertId);
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

//DOHVAĆANJE OBROKA
app.get("/api/obroci", async (req, res) => {
  try {
    const korisnikid = req.query.korisnikid;

    if (!korisnikid) {
      return res.status(400).json({ error: "korisnikid je obavezan" });
    }

    const [results] = await db.query(
      "SELECT id, vrstaObroka, datumObroka, kalorije, proteini, masti, ugljikohidrati FROM obrok WHERE korisnikid = ? ORDER BY datumObroka DESC",
      [korisnikid]
    );

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška u dohvaćanju obroka" });
  }
});

// MIJENANJE OBROKA
app.put("/api/obrok/:id", async (req, res) => {
  const { id } = req.params;
  const {
    vrstaObroka,
    datumObroka,
    kalorije,
    proteini,
    masti,
    ugljikohidrati,
  } = req.body;
  try {
    const [result] = await db.query(
      "UPDATE obrok SET vrstaObroka = ?, datumObroka = ?, kalorije = ?, proteini = ?, masti = ?, ugljikohidrati = ? WHERE id = ?",
      [vrstaObroka, datumObroka, kalorije, proteini, masti, ugljikohidrati, id]
    );

    console.log("Obrok uspješno promijenjen:");
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

// BRISANJE OBROKA
app.delete("/api/obrok/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.query("DELETE FROM obrok WHERE id = ?", [id]);
    console.log("Obrok uspješno obrisan");
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

//------------------------------------------------------------------------------------------- TRENING -----------------------------------------------------------------------------------------------------------
//
// DODAVANJE TRENINGA
app.post("/api/trening", async (req, res) => {
  const { korisnikid, vrstaTreninga, datumTreninga } = req.body;

  try {
    const [result] = await db.query(
      ` INSERT INTO trening (korisnikid, vrstaTreninga, datumTreninga)
      VALUES (?, ?, ?)`,
      [korisnikid, vrstaTreninga, datumTreninga]
    );

    console.log("Trening uspješno unesen s ID:", result.insertId);
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

// DOHVAĆANJE TRENINGA
app.get("/api/treninzi", async (req, res) => {
  try {
    const korisnikid = req.query.korisnikid;

    if (!korisnikid) {
      return res.status(400).json({ error: "korisnikid je obavezan" });
    }

    const [results] = await db.query(
      "SELECT id, vrstaTreninga, datumTreninga FROM trening WHERE korisnikid = ? ORDER BY datumTreninga DESC",
      [korisnikid]
    );

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška u dohvaćanju treninga" });
  }
});

// MIJENANJE TRENINGA
app.put("/api/trening/:id", async (req, res) => {
  const { id } = req.params;
  const { vrstaTreninga, datumTreninga } = req.body;
  try {
    const [result] = await db.query(
      "UPDATE trening SET vrstaTreninga = ?, datumTreninga = ? WHERE id = ?",
      [vrstaTreninga, datumTreninga, id]
    );

    console.log("Trening uspješno promijenjen");
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

// BRISANJE TRENINGA
app.delete("/api/trening/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query("DELETE FROM trening WHERE id = ?", [id]);

    console.log("Trening uspješno promijenjen");
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

//------------------------------------------------------------------------------------------- SPRAVE -----------------------------------------------------------------------------------------------------------
//
// DODAVANJE SPRAVE
app.post("/api/sprava", async (req, res) => {
  const { naziv } = req.body;
  try {
    const [result] = await db.query(`INSERT INTO sprava (naziv) VALUES (?)`, [
      naziv,
    ]);
    console.log("Sprava uspješno dodana");
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

// DOHVAĆANJE SPRAVE
app.get("/api/sprave", async (req, res) => {
  try {
    const [results] = await db.query("SELECT * FROM sprava");
    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška u dohvaćanju sprava" });
  }
});

// MIJENANJE SPRAVE
app.put("/api/sprava/:id", async (req, res) => {
  const { id } = req.params;
  const { naziv } = req.body;
  try {
    const [result] = await db.query(
      "UPDATE sprava SET naziv = ? WHERE id = ?",
      [naziv, id]
    );
    console.log("Sprava uspješno promijenjena");
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

// BRISANJE SPRAVE
app.delete("/api/sprava/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query("DELETE FROM sprava WHERE id = ?", [id]);
    console.log("Sprava uspješno obrisana");
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

// ----------------------------------------------------------------------- PLAN PREHRANE ---------------------------------------------------------------

// DODAVANJE PLANA PREHRANE
app.post(
  "/api/plan_prehrane_upload",
  upload.single("pdf"),
  async (req, res) => {
    try {
      const naziv = req.body.naziv;
      if (!req.file) {
        return res.status(400).json({ error: "Datoteka nije poslana" });
      }

      const url = req.file.path;

      // Unesi u bazu
      const [result] = await db.query(
        "INSERT INTO planPrehrane (naziv, url) VALUES (?, ?)",
        [naziv, url]
      );

      res.json({ success: true, file: url, id: result.insertId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Greška na serveru" });
    }
  }
);

// DOHVAĆANJE PLANA PREHRANE
app.get("/api/plan_prehrane_dohvati", async (req, res) => {
  try {
    const [result] = await db.query("SELECT * FROM planprehrane");
    res.json({ success: true, data: result });
    console.log(result);
  } catch (err) {
    console.error("Greška kod dohvaćanja planova:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// BRISANJE PLANA PREHRANE
app.delete("/api/plan_prehrane_delete/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const [result] = await db.query(
      "SELECT URL FROM planprehrane WHERE id = ?",
      [id]
    );

    if (result.length === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Plan nije pronađen" });
    }

    const filePath = path.join(__dirname, result[0].URL);

    fs.unlink(filePath, (err) => {
      if (err) {
        console.error("Greška pri brisanju fajla:", err);
      }
    });

    await db.query("DELETE FROM planprehrane WHERE id = ?", [id]);

    res.json({ success: true, message: "Plan uspješno obrisan" });
  } catch (error) {
    console.error("Greška pri brisanju plana:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------- PLAN TRENINGA ---------------------------------------------------------------

// DODAVANJE PLANA TRENINGA
app.post(
  "/api/plan_treninga_upload",
  upload.single("pdf"),
  async (req, res) => {
    try {
      const naziv = req.body.naziv;
      if (!req.file) {
        return res.status(400).json({ error: "Datoteka nije poslana" });
      }

      const url = req.file.path;

      const [result] = await db.query(
        "INSERT INTO planTreninga (naziv, url) VALUES (?, ?)",
        [naziv, url]
      );

      res.json({ success: true, file: url, id: result.insertId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Greška na serveru" });
    }
  }
);

// DOHVAĆANJE PLANA TRENINGA
app.get("/api/plan_treninga_dohvati", async (req, res) => {
  try {
    const [result] = await db.query("SELECT * FROM plantreninga");
    res.json({ success: true, data: result });
    console.log(result);
  } catch (err) {
    console.error("Greška kod dohvaćanja planova:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// BRISANJE PLANA TRENINGA
app.delete("/api/plan_treninga_delete/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const [result] = await db.query(
      "SELECT URL FROM plantreninga WHERE id = ?",
      [id]
    );

    if (result.length === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Plan nije pronađen" });
    }

    const filePath = path.join(__dirname, result[0].URL);

    fs.unlink(filePath, (err) => {
      if (err) {
        console.error("Greška pri brisanju fajla:", err);
      }
    });

    await db.query("DELETE FROM plantreninga WHERE id = ?", [id]);

    res.json({ success: true, message: "Plan uspješno obrisan" });
  } catch (error) {
    console.error("Greška pri brisanju plana:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ---------------------------------------------------------------------- EVIDENCIJA ČLANOVA I ČLANARINA --------------------------------------------------------------------------

//DOHVAĆANJE ČLANOVA I ČLANARINA
app.get("/api/clanovi", async (req, res) => {
  try {
    const [result] = await db.query(
      `SELECT * from korisnik WHERE ulogaID != 1;`
    );

    res.json({ success: true, data: result });
    console.log(result);
  } catch (error) {
    console.error("Greška kod dohvaćanja:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

//MIJENJANJE ČLANA
app.put("/api/clanovi/:id", async (req, res) => {
  const { id } = req.params;
  const { ime, prezime, email, lozinka } = req.body;
  try {
    const [result] = await db.query(
      "UPDATE korisnik SET ime = ?, prezime = ?, email = ?, lozinka = ? WHERE id = ?",
      [ime, prezime, email, lozinka, id]
    );
    console.log("Član uspješno promijenjen");
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

//BRISANJE ČLANA
app.delete("/api/clanovi/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query("DELETE FROM korisnik WHERE id = ?", [id]);

    console.log("Korisnik uspješno izbrisan");
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška na serveru" });
  }
});

app.listen(3001, () => console.log("Server sluša na http://localhost:3001"));

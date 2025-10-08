import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./components_css/Profil.css";

const Profil = ({ user }) => {
  const navigate = useNavigate();
  const [ime, setIme] = useState(user.ime);
  const [prezime, setPrezime] = useState(user.prezime);
  const [email, setEmail] = useState(user.email);
  const [staraLozinka, setStaraLozinka] = useState("");
  const [novaLozinka, setNovaLozinka] = useState("");
  const [potvrdaNoveLozinke, setPotvrdaNoveLozinke] = useState("");
  const [prikaziModalLozinka, setPrikaziModalLozinka] = useState(false);
  const [lozinkaPotvrda, setLozinkaPotvrda] = useState("");
  const [toastPoruka, setToastPoruka] = useState("");
  const [toastTip, setToastTip] = useState("success");

  const clanarineLabel = {
    1: "VIP",
    2: "Premium",
  };

  const prikaziToast = (poruka, tip = "success") => {
    setToastPoruka(poruka);
    setToastTip(tip);
    setTimeout(() => setToastPoruka(""), 1500);
  };

  const izmjenaPodataka = () => {
    setPrikaziModalLozinka(true);
  };

  const potvrdaIzmjene = async () => {
    if (!lozinkaPotvrda) {
      alert("Molimo unesite lozinku za potvrdu.");
      return;
    }

    try {
      const res = await axios.post(
        `http://localhost:3001/api/korisnik/azuriranje`,
        {
          korisnikId: user.id,
          ime,
          prezime,
          email,
          trenutnaLozinka: lozinkaPotvrda,
        }
      );
      prikaziToast("Podatci su uspješno ažurirani!", "success");
      setPrikaziModalLozinka(false);
      setLozinkaPotvrda("");
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        prikaziToast(error.response.data.error, "error");
      } else {
        prikaziToast(
          "Došlo je do greške prilikom mijenjanja. Pokušajte ponovno.",
          "error"
        );
      }
    }
  };

  const izmjenaLozinka = async () => {
    if (!staraLozinka || !novaLozinka || !potvrdaNoveLozinke) {
      prikaziToast("Molimo unesite sva polja!", "error");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:3001/api/korisnik/promjena-lozinke",
        {
          id: user.id,
          staraLozinka,
          novaLozinka,
          potvrdaNoveLozinke,
        }
      );

      prikaziToast("Lozinka je uspješno promijenjena!", "success");

      setStaraLozinka("");
      setNovaLozinka("");
      setPotvrdaNoveLozinke("");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      if (error.response?.data?.error) {
        prikaziToast(error.response.data.error, "error");
      } else {
        prikaziToast("Došlo je do greške pri promjeni lozinke.", "error");
      }
    }
  };
  return (
    <div className="profil-container">
      <h2>Korisnički podaci</h2>

      {/* Osnovni podaci */}
      <section className="profil-section">
        <h3>Osnovni podaci</h3>
        <div className="form-group">
          <label className="label-tekst">Ime:</label>
          <input
            type="text"
            value={ime}
            onChange={(e) => setIme(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="label-tekst">Prezime:</label>
          <input
            type="text"
            value={prezime}
            onChange={(e) => setPrezime(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="label-tekst">Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button className="profil-btn" onClick={izmjenaPodataka}>
          Spremi promjene
        </button>
      </section>

      {/* Promjena lozinke */}
      <section className="profil-section">
        <h3>Promjena lozinke</h3>
        <div className="form-group">
          <label className="label-tekst">Stara lozinka:</label>
          <input
            type="password"
            value={staraLozinka}
            onChange={(e) => setStaraLozinka(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="label-tekst">Nova lozinka:</label>
          <input
            type="password"
            value={novaLozinka}
            onChange={(e) => setNovaLozinka(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="label-tekst">Potvrdi novu lozinku:</label>
          <input
            type="password"
            value={potvrdaNoveLozinke}
            onChange={(e) => setPotvrdaNoveLozinke(e.target.value)}
          />
        </div>
        <button className="profil-btn" onClick={izmjenaLozinka}>
          Promijeni lozinku
        </button>
      </section>

      {/* Članarina */}
      <section className="profil-section">
        <h3>Podaci o članarini</h3>
        <p>
          <strong>Vrsta članarine:</strong>{" "}
          {clanarineLabel[user.clanarina?.vrstaClanarineID] || "Nema"}
        </p>
        <p>
          <strong>Datum isteka:</strong>{" "}
          {user.clanarina?.datumIsteka
            ? new Date(user.clanarina.datumIsteka).toLocaleDateString("hr-HR")
            : "Nema"}
        </p>
      </section>

      {prikaziModalLozinka && (
        <div className="modal-backdrop">
          <div className="modal-content" role="dialog" aria-modal="true">
            <h3>Potvrdi promjenu</h3>
            <p>Za potvrdu promjene unesite svoju lozinku:</p>
            <input
              type="password"
              value={lozinkaPotvrda}
              onChange={(e) => setLozinkaPotvrda(e.target.value)}
            />
            <div style={{ marginTop: "15px" }}>
              <button onClick={potvrdaIzmjene} style={{ marginRight: "10px" }}>
                Potvrdi
              </button>
              <button
                onClick={() => {
                  setPrikaziModalLozinka(false);
                  setLozinkaPotvrda("");
                }}
              >
                Odustani
              </button>
            </div>
          </div>
        </div>
      )}

      {toastPoruka && (
        <div
          className={`toast-poruka ${
            toastTip === "error" ? "toast-error" : "toast-success"
          }`}
        >
          {toastPoruka}
        </div>
      )}
    </div>
  );
};

export default Profil;

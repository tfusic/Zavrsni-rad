import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./components_css/Clanovi.css";

const Clanovi = ({ user }) => {
  const [clanovi, setClanovi] = useState([]);
  const [form, setForm] = useState({
    id: null,
    ime: "",
    prezime: "",
    email: "",
    lozinka: "",
    ulogaID: "",
    vrstaClanarine: "",
  });
  const [toastPoruka, setToastPoruka] = useState("");
  const [toastTip, setToastTip] = useState("success");
  const [editId, setEditId] = useState(null);

  const prikaziToast = (poruka, tip = "success") => {
    setToastPoruka(poruka);
    setToastTip(tip);
    setTimeout(() => setToastPoruka(""), 1500);
  };

  const dohvatiClanove = async () => {
    try {
      const res = await axios.get("http://localhost:3001/api/clanovi");
      console.log("Clanovi primljeni:", res.data);
      setClanovi(res.data.data);
    } catch (err) {
      console.error("Greška u dohvaćanju članova:", err);
    }
  };

  useEffect(() => {
    dohvatiClanove();
  }, []);

  const promjenaPodataka = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const oznaceniClan = (clanovi) => {
    setForm({
      ime: clanovi.ime,
      prezime: clanovi.prezime,
      email: clanovi.email,
      lozinka: clanovi.lozinka,
    });
    setEditId(clanovi.id);
  };

  const potvrdaRegistracije = async (e) => {
    e.preventDefault();

    const { ime, prezime, email, lozinka, vrstaClanarine } = form;

    if (!ime || !prezime || !email || !lozinka || !vrstaClanarine) {
      prikaziToast("Molimo ispunite sva polja!", "error");
      return;
    }

    let clanarinaTip = null;
    if (vrstaClanarine.toLowerCase() === "vip") {
      clanarinaTip = 1;
    } else if (vrstaClanarine.toLowerCase() === "premium") {
      clanarinaTip = 2;
    }

    try {
      const res = await axios.post("http://localhost:3001/api/registracija", {
        ime,
        prezime,
        email,
        lozinka,
        clanarinaTip,
      });

      if (res.status === 201) {
        dohvatiClanove();
        prikaziToast("Registracija uspješna!", "success");
        setForm({
          ime: "",
          prezime: "",
          email: "",
          lozinka: "",
          vrstaClanarine: "",
          ulogaID: "",
        });
      }
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        prikaziToast(error.response.data.error, "error");
      } else {
        prikaziToast(
          "Došlo je do greške prilikom registracije. Pokušajte ponovno.",
          "error"
        );
      }
    }
  };

  const urediClana = async () => {
    try {
      await axios.put(`http://localhost:3001/api/clanovi/${editId}`, {
        ime: form.ime,
        prezime: form.prezime,
        email: form.email,
        lozinka: form.lozinka,
      });

      prikaziToast("Član ažuriran!", "success");
      setEditId(null);
      setForm({
        ime: "",
        prezime: "",
        email: "",
        lozinka: "",
      });
      dohvatiClanove();
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        prikaziToast(error.response.data.error, "error");
      } else {
        prikaziToast(
          "Došlo je do greške prilikom ažuriranja. Pokušajte ponovno.",
          "error"
        );
      }
    }
  };

  const obrisiClana = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/api/clanovi/${id}`);
      prikaziToast("Član izbrisan!");
      dohvatiClanove();
    } catch (err) {
      prikaziToast("Greška pri brisanju!", "error");
    }
  };

  return (
    <div style={{ display: "flex", gap: "2rem", padding: "2rem" }}>
      <div className="clanovi-container">
        <h2 style={{ color: "#007bff" }}>Unos članova</h2>
        <form onSubmit={(e) => e.preventDefault()}>
          <div className="div-forma">Ime</div>
          <input
            name="ime"
            placeholder="Ime"
            value={form.ime}
            onChange={promjenaPodataka}
            required
          />
          <div className="div-forma">Prezime</div>
          <input
            name="prezime"
            placeholder="Prezime"
            value={form.prezime}
            onChange={promjenaPodataka}
            required
          />
          <div className="div-forma">Email</div>
          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={promjenaPodataka}
          />
          <div className="div-forma">Lozinka</div>
          <input
            type="password"
            name="lozinka"
            placeholder="Lozinka"
            value={form.lozinka}
            onChange={promjenaPodataka}
          />
          <div className="div-forma">
            Vrsta članarine - samo kod dodavanja novog člana
          </div>
          <select
            name="vrstaClanarine"
            className="clanarina-odabir"
            value={form.vrstaClanarine}
            onChange={promjenaPodataka}
            required
          >
            <option value="">-- Odaberite --</option>
            <option value="vip">VIP</option>
            <option value="premium">Premium</option>
          </select>
          <button
            className="btn-submit"
            type="button"
            onClick={potvrdaRegistracije}
          >
            Spremi
          </button>
          <button
            className="btn-submit"
            type="button"
            onClick={urediClana}
            disabled={!editId}
          >
            Promijeni
          </button>
        </form>
      </div>

      <div className="lista-clanova" style={{ flex: 2 }}>
        <div className="tablica-wrapper">
          <h2 style={{ color: "white" }}>Izmjena članova</h2>
          <table border="1" cellPadding={8} className="tablica-clanova">
            <thead>
              <tr>
                <th>Ime</th>
                <th>Prezime</th>
                <th>Email</th>
                <th>Lozinka </th>
                <th>Brisanje</th>
              </tr>
            </thead>
            <tbody>
              {clanovi.map((o, i) => (
                <tr
                  key={i}
                  onClick={() => oznaceniClan(o)}
                  style={{ cursor: "pointer" }}
                >
                  <td>{o.ime || "Nema"}</td>
                  <td>{o.prezime ?? "Nema"}</td>
                  <td>{o.email ?? "Nema"}</td>
                  <td>{o.lozinka ?? "Nema"}</td>
                  <td>
                    <button
                      className="btn-obrisi"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        obrisiClana(o.id);
                      }}
                    >
                      Obriši
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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

export default Clanovi;

import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./components_css/Treninzi.css";

const Treninzi = ({ user }) => {
  const [treninzi, setTreninzi] = useState([]);
  const [form, setForm] = useState({
    korisnikid: user.id,
    vrstaTreninga: "",
    datumTreninga: "",
  });
  const [toastPoruka, setToastPoruka] = useState("");
  const [toastTip, setToastTip] = useState("success");
  const [trigger, setTrigger] = useState(0);
  const [editId, setEditId] = useState(null);

  const prikaziToast = (poruka, tip = "success") => {
    setToastPoruka(poruka);
    setToastTip(tip);
    setTimeout(() => setToastPoruka(""), 1500);
  };

  useEffect(() => {
    if (user?.id) {
      dohvatiTreninzi(user.id);
    }
  }, [user]);

  const dohvatiTreninzi = async (korisnikId) => {
    try {
      console.log("Šaljem korisnikId:", korisnikId);
      const res = await axios.get("http://localhost:3001/api/treninzi", {
        params: { korisnikid: korisnikId },
      });
      console.log("Treninzi primljeni:", res.data);
      setTreninzi(res.data);
    } catch (err) {
      console.error("Greška u dohvatiTreninzi:", err);
    }
  };

  const promjenaPodataka = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const dodajTrening = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:3001/api/trening", form);
      if (res.data.success) {
        prikaziToast("Trening uspješno unešen!", "success");
        dohvatiTreninzi(user.id);
        setForm({
          korisnikid: user.id,
          vrstaTreninga: "",
          datumTreninga: "",
        });
      }
    } catch (err) {
      console.error("Greška kod unosa treninga:", err);
      prikaziToast("Greška kod unosa!", "error");
    }
  };

  const oznaceniTrening = (trening) => {
    let lokalniDatum = "";
    if (trening.datumTreninga) {
      const date = new Date(trening.datumTreninga);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      lokalniDatum = `${year}-${month}-${day}`;
    }

    setForm({
      korisnikid: trening.korisnikid,
      vrstaTreninga: trening.vrstaTreninga,
      datumTreninga: lokalniDatum,
    });
    setEditId(trening.id);
  };

  const promijeniTrening = async () => {
    if (!editId) {
      prikaziToast("Nije odabran trening za uređivanje!", "error");
      return;
    }
    if (!form.vrstaTreninga.trim() || !form.datumTreninga) {
      prikaziToast("Popuni obavezna polja!", "error");
      return;
    }
    try {
      const res = await axios.put(
        `http://localhost:3001/api/trening/${editId}`,
        form
      );
      setTreninzi((prev) =>
        prev.map((o) => (o.id === editId ? { ...o, ...form } : o))
      );
      if (res.data.success) {
        setForm({
          korisnikid: user.id,
          vrstaTreninga: "",
          datumTreninga: "",
        });
        setEditId(null);
        prikaziToast("Trening uspješno promijenjen!", "success");
        dohvatiTreninzi(user.id);
      }
    } catch (err) {
      console.error("Greška kod uređivanja trening:", err);
      prikaziToast("Greška kod uređivanja!", "error");
    }
  };

  const obrisiTrening = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/api/trening/${id}`);
      setTreninzi((prev) => prev.filter((o) => o.id !== id));
      prikaziToast("Trening obrisan!", "success");
      if (editId === id) {
        setForm({
          korisnikid: user.id,
          vrstaTreninga: "",
          datumTreninga: "",
        });
        setEditId(null);
      }
    } catch (err) {
      console.error("Greška kod brisanja treninga:", err);
      prikaziToast("Greška kod brisanja!", "error");
    }
  };

  const generirajPDF = () => {
    const doc = new jsPDF();

    doc.setFont("helvetica");
    doc.setFontSize(15);
    doc.setCharSpace(0);

    const today = new Date().toLocaleDateString("hr-HR");
    doc.text(`Datum preuzimanja: ${today}`, 14, 15);
    doc.text(`${user.ime} ${user.prezime}`, 14, 25);
    doc.text("Evidencija treninga", 14, 45);
    const tableColumn = ["Vrsta treninga", "Datum"];
    const tableRows = [];

    treninzi.forEach((trening) => {
      tableRows.push([
        trening.vrstaTreninga,
        new Date(trening.datumTreninga).toLocaleDateString("hr-HR"),
      ]);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 50,
    });

    doc.save("evidencija_treninga.pdf");
  };

  return (
    <div style={{ display: "flex", gap: "2rem", padding: "2rem" }}>
      <div className="treninzi-container">
        <h2 style={{ color: "#007bff" }}>Unos treninga</h2>
        <form onSubmit={dodajTrening}>
          <div className="div-forma">Vrsta treninga</div>
          <input
            name="vrstaTreninga"
            placeholder="Vrsta treninga"
            value={form.vrstaTreninga}
            onChange={promjenaPodataka}
            required
          />
          <div className="div-forma">Datum treninga</div>
          <input
            type="date"
            name="datumTreninga"
            value={form.datumTreninga}
            onChange={promjenaPodataka}
            required
          />
          <button className="btn-submit" type="submit">
            Spremi trening
          </button>
          <button
            className="btn-submit"
            type="button"
            onClick={promijeniTrening}
            disabled={!editId}
          >
            Promijeni
          </button>
        </form>

        <button
          className="btn-pdf"
          style={{ marginTop: "1rem" }}
          onClick={generirajPDF}
        >
          Preuzmi PDF
        </button>
      </div>

      <div className="lista-prehrane" style={{ flex: 2 }}>
        <div className="tablica-wrapper">
          <h2 style={{ color: "white" }}>Popis treninga</h2>
          <table border="1" cellPadding={8} className="tablica">
            <thead>
              <tr>
                <th>Vrsta treninga</th>
                <th>Datum</th>
                <th>Brisanje</th>
              </tr>
            </thead>
            <tbody>
              {treninzi.map((o, i) => (
                <tr
                  key={i}
                  onClick={() => oznaceniTrening(o)}
                  style={{ cursor: "pointer" }}
                >
                  <td>{o.vrstaTreninga || "N/A"}</td>
                  <td>
                    {o.datumTreninga
                      ? new Date(o.datumTreninga).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td>
                    <button
                      className="btn-obrisi"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        obrisiTrening(o.id);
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

export default Treninzi;

import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./components_css/Sprave.css";

const Sprave = () => {
  const [sprave, setSprave] = useState([]);
  const [naziv, setNaziv] = useState("");
  const [editId, setEditId] = useState(null);
  const [toastPoruka, setToastPoruka] = useState("");
  const [toastTip, setToastTip] = useState("success");

  const prikaziToast = (poruka, tip = "success") => {
    setToastPoruka(poruka);
    setToastTip(tip);
    setTimeout(() => setToastPoruka(""), 1500);
  };

  const dohvatiSprave = async () => {
    try {
      const res = await axios.get("http://localhost:3001/api/sprave");
      setSprave(res.data);
    } catch (err) {
      console.error("Greška pri dohvatu sprava:", err);
    }
  };

  useEffect(() => {
    dohvatiSprave();
  }, []);

  const dodajSpravu = async () => {
    if (!naziv.trim()) return;

    try {
      const res = await axios.post("http://localhost:3001/api/sprava", {
        naziv,
      });
      const novaSprava = { id: res.data.id, naziv };
      setSprave((prev) => [...prev, novaSprava]);
      setNaziv("");
      prikaziToast("Sprava uspješno dodana!", "success");
    } catch (err) {
      console.error("Greška kod unosa sprave:", err);
      prikaziToast("Greška kod unosa!", "error");
    }
  };

  const promijeniSpravu = async () => {
    if (!editId) {
      prikaziToast("Nije odabrana sprava za uređivanje!", "error");
      return;
    }
    if (!naziv.trim()) return;

    try {
      await axios.put(`http://localhost:3001/api/sprava/${editId}`, { naziv });
      setSprave((prev) =>
        prev.map((s) => (s.id === editId ? { ...s, naziv } : s))
      );
      setNaziv("");
      setEditId(null);
      prikaziToast("Sprava uspješno promijenjena!", "success");
    } catch (err) {
      console.error("Greška kod uređivanja sprave:", err);
      prikaziToast("Greška kod uređivanja!", "error");
    }
  };

  const obrisiSpravu = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/api/sprava/${id}`);
      setSprave((prev) => prev.filter((s) => s.id !== id));
      prikaziToast("Sprava obrisana!");
      if (editId === id) {
        setNaziv("");
        setEditId(null);
      }
    } catch (err) {
      console.error("Greška kod brisanja:", err);
      prikaziToast("Greška kod brisanja!", "error");
    }
  };

  const oznacenaSprava = (sprava) => {
    setNaziv(sprava.naziv);
    setEditId(sprava.id);
  };

  const generirajPDF = () => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString("hr-HR");

    doc.setFont("helvetica");
    doc.setFontSize(15);
    doc.text(`Datum: ${today}`, 14, 15);
    doc.text("Evidencija sprava", 14, 30);

    const tableColumn = ["Vrsta sprave"];
    const tableRows = sprave.map((s) => [s.naziv]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
    });

    doc.save("sprave.pdf");
  };

  return (
    <div style={{ display: "flex", gap: "2rem", padding: "2rem" }}>
      <div className="Sprave-container">
        <h2 style={{ color: "#007bff" }}>Unos sprave</h2>
        <div className="div-forma">Naziv sprave</div>
        <input
          type="text"
          placeholder="Naziv sprave"
          value={naziv}
          onChange={(e) => setNaziv(e.target.value)}
          required
          style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
        />
        <button
          className="btn-submit"
          onClick={dodajSpravu}
          style={{ marginBottom: "10px" }}
        >
          Spremi
        </button>
        <button
          className="btn-submit"
          onClick={promijeniSpravu}
          disabled={!editId}
        >
          Promijeni
        </button>

        <button
          className="btn-pdf"
          style={{ marginTop: "20px" }}
          onClick={generirajPDF}
        >
          Preuzmi PDF
        </button>
      </div>

      <div className="lista-prehrane" style={{ flex: 2 }}>
        <div className="tablica-wrapper">
          <h2 style={{ color: "white" }}>Popis sprava</h2>
          <table border="1" cellPadding={8} className="tablica-sprave">
            <thead>
              <tr>
                <th>Naziv sprave</th>
                <th>Brisanje</th>
              </tr>
            </thead>
            <tbody>
              {sprave.map((s, i) => (
                <tr
                  key={i}
                  onClick={() => oznacenaSprava(s)}
                  style={{ cursor: "pointer" }}
                >
                  <td>{s.naziv}</td>
                  <td>
                    <button
                      className="btn-obrisi"
                      onClick={(e) => {
                        e.stopPropagation();
                        obrisiSpravu(s.id);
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

export default Sprave;

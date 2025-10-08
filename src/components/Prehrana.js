import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./components_css/Prehrana.css";

const Prehrana = ({ user }) => {
  const [obroci, setObroci] = useState([]);
  const [form, setForm] = useState({
    korisnikid: user.id,
    vrstaObroka: "",
    datumObroka: "",
    kalorije: "",
    proteini: "",
    masti: "",
    ugljikohidrati: "",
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

  const dohvatiObroci = async (korisnikId) => {
    try {
      console.log("Šaljem korisnikId:", korisnikId);
      const res = await axios.get("http://localhost:3001/api/obroci", {
        params: { korisnikid: korisnikId },
      });
      console.log("Obroci primljeni:", res.data);
      setObroci(res.data);
    } catch (err) {
      console.error("Greška u dohvatiObroci:", err);
    }
  };

  useEffect(() => {
    if (user?.id) {
      dohvatiObroci(user.id);
    }
  }, [user]);

  const promjenaPodataka = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const dodajObrok = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:3001/api/obrok", form);
      console.log("Odgovor od servera:", res.data);
      if (res.data.success) {
        prikaziToast("Obrok uspješno unešen!", "success");
        dohvatiObroci(user.id);
        setForm({
          korisnikid: user.id,
          vrstaObroka: "",
          datumObroka: "",
          kalorije: "",
          proteini: "",
          masti: "",
          ugljikohidrati: "",
        });
      }
    } catch (err) {
      console.error("Greška kod unosa obroka:", err);
      prikaziToast("Greška kod unosa!", "error");
    }
  };

  const oznaceniObrok = (obrok) => {
    let lokalniDatum = "";
    if (obrok.datumObroka) {
      const date = new Date(obrok.datumObroka);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      lokalniDatum = `${year}-${month}-${day}`;
    }

    setForm({
      korisnikid: obrok.korisnikid,
      vrstaObroka: obrok.vrstaObroka,
      datumObroka: lokalniDatum,
      kalorije: obrok.kalorije || "",
      proteini: obrok.proteini || "",
      masti: obrok.masti || "",
      ugljikohidrati: obrok.ugljikohidrati || "",
    });
    setEditId(obrok.id);
  };

  const promijeniObrok = async () => {
    if (!editId) {
      prikaziToast("Nije odabran obrok za uređivanje!", "error");
      return;
    }
    if (!form.vrstaObroka.trim() || !form.datumObroka) {
      prikaziToast("Popuni obavezna polja!", "error");
      return;
    }
    try {
      await axios.put(`http://localhost:3001/api/obrok/${editId}`, form);
      setObroci((prev) =>
        prev.map((o) => (o.id === editId ? { ...o, ...form } : o))
      );
      setForm({
        korisnikid: user.id,
        vrstaObroka: "",
        datumObroka: "",
        kalorije: "",
        proteini: "",
        masti: "",
        ugljikohidrati: "",
      });
      setEditId(null);
      prikaziToast("Obrok uspješno promijenjen!", "success");
    } catch (err) {
      console.error("Greška kod uređivanja obroka:", err);
      prikaziToast("Greška kod uređivanja!", "error");
    }
  };

  const obrisiObrok = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/api/obrok/${id}`);
      setObroci((prev) => prev.filter((o) => o.id !== id));
      prikaziToast("Obrok obrisan!", "success");
      if (editId === id) {
        setForm({
          korisnikid: user.id,
          vrstaObroka: "",
          datumObroka: "",
          kalorije: "",
          proteini: "",
          masti: "",
          ugljikohidrati: "",
        });
        setEditId(null);
      }
    } catch (err) {
      console.error("Greška kod brisanja obroka:", err);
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
    doc.text("Evidencija obroka", 14, 45);
    const tableColumn = [
      "Vrsta obroka",
      "Datum",
      "Kalorije",
      "Proteini",
      "Masti",
      "Ugljikohidrati",
    ];
    const tableRows = [];

    obroci.forEach((obrok) => {
      tableRows.push([
        obrok.vrstaObroka,
        new Date(obrok.datumObroka).toLocaleDateString("hr-HR"),
        obrok.kalorije,
        obrok.proteini,
        obrok.masti,
        obrok.ugljikohidrati,
      ]);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 50,
    });

    doc.save("evidencija_obroka.pdf");
  };

  return (
    <div style={{ display: "flex", gap: "2rem", padding: "2rem" }}>
      <div className="prehrana-container">
        <h2 style={{ color: "#007bff" }}>Unos obroka</h2>
        <form onSubmit={dodajObrok}>
          <div className="div-forma">Vrsta obroka</div>
          <input
            name="vrstaObroka"
            placeholder="Vrsta obroka"
            value={form.vrstaObroka}
            onChange={promjenaPodataka}
            required
          />
          <div className="div-forma">Datum obroka</div>
          <input
            type="date"
            name="datumObroka"
            value={form.datumObroka}
            onChange={promjenaPodataka}
            required
          />
          <div className="div-forma">Kalorije</div>
          <input
            name="kalorije"
            placeholder="Kalorije"
            value={form.kalorije}
            onChange={promjenaPodataka}
            required
          />
          <div className="div-forma">Proteini</div>
          <input
            name="proteini"
            placeholder="Proteini (g)"
            value={form.proteini}
            onChange={promjenaPodataka}
            required
          />
          <div className="div-forma">Masti</div>
          <input
            name="masti"
            placeholder="Masti (g)"
            value={form.masti}
            onChange={promjenaPodataka}
            required
          />
          <div className="div-forma">Ugljikohidrati</div>
          <input
            name="ugljikohidrati"
            placeholder="Ugljikohidrati (g)"
            value={form.ugljikohidrati}
            onChange={promjenaPodataka}
            required
          />
          <button className="btn-submit" type="btn-submit">
            Spremi obrok
          </button>
          <button
            className="btn-submit"
            type="button"
            onClick={promijeniObrok}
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
          <h2 style={{ color: "white" }}>Popis obroka</h2>
          <table border="1" cellPadding={8} className="tablica-prehrana">
            <thead>
              <tr>
                <th>Vrsta obroka</th>
                <th>Datum</th>
                <th>Kalorije (kcal)</th>
                <th>Proteini (g)</th>
                <th>Masti (g)</th>
                <th>Ugljikohidrati (g)</th>
                <th>Brisanje</th>
              </tr>
            </thead>
            <tbody>
              {obroci.map((o, i) => (
                <tr
                  key={i}
                  onClick={() => oznaceniObrok(o)}
                  style={{ cursor: "pointer" }}
                >
                  <td>{o.vrstaObroka || o.naziv || "N/A"}</td>
                  <td>
                    {o.datumObroka
                      ? new Date(o.datumObroka).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td>{o.kalorije ?? "N/A"}</td>
                  <td>{o.proteini ?? "N/A"}</td>
                  <td>{o.masti ?? "N/A"}</td>
                  <td>{o.ugljikohidrati ?? "N/A"}</td>
                  <td>
                    <button
                      className="btn-obrisi"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        obrisiObrok(o.id);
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

export default Prehrana;

import React, { useState } from "react";
import axios from "axios";
import { useEffect } from "react";

import "./components_css/Plan_prehrane_voditelj.css";

const Plan_prehrane_voditelj = () => {
  const [dat, setDat] = useState(null);
  const [naziv, setNaziv] = useState("");
  const [planovi, setPlanovi] = useState([]);
  const [toastPoruka, setToastPoruka] = useState("");
  const [toastTip, setToastTip] = useState("success");

  const prikaziToast = (poruka, tip = "success") => {
    setToastPoruka(poruka);
    setToastTip(tip);
    setTimeout(() => setToastPoruka(""), 1500);
  };

  const fetchPlanovi = async () => {
    try {
      const res = await axios.get(
        "http://localhost:3001/api/plan_prehrane_dohvati"
      );
      if (res.data.success) {
        setPlanovi(res.data.data);
      }
    } catch (error) {
      console.error("Greška prilikom dohvaćanja planova:", error);
    }
  };

  useEffect(() => {
    fetchPlanovi();
  }, []);

  const handlePosalji = async () => {
    if (!dat || !naziv) {
      prikaziToast("Unesi naziv i odaberi datoteku.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("pdf", dat);
    formData.append("naziv", naziv);

    try {
      const res = await axios.post(
        "http://localhost:3001/api/plan_prehrane_upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (res.data.success) {
        prikaziToast("Upload uspješan!", "success");
        fetchPlanovi();
        setNaziv("");
        setDat(null);
      } else {
        prikaziToast("Greška: " + res.data.error, "error");
      }
    } catch (error) {
      prikaziToast("Greška prilikom slanja: " + error.message, "error");
    }
  };

  const handleObrisi = async (id) => {
    try {
      const res = await axios.delete(
        `http://localhost:3001/api/plan_prehrane_delete/${id}`
      );
      if (res.data.success) {
        prikaziToast("Plan je uspješno obrisan.", "success");
        setPlanovi(planovi.filter((plan) => plan.id !== id));
      } else {
        prikaziToast("Greška pri brisanju: " + res.data.error, "error");
      }
    } catch (error) {
      prikaziToast("Greška pri brisanju: " + error.message, "error");
    }
  };

  return (
    <div>
      <div className="plan-prehrane-container">
        <h2>Planovi prehrane</h2>
        <form
          className="plan-prehrane-form"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="div-forma">Naziv plana</div>
          <input
            type="text"
            className="plan-prehrane-input"
            placeholder="Naziv plana"
            value={naziv}
            onChange={(e) => setNaziv(e.target.value)}
          />
          <div className="div-forma">Datoteka</div>
          <input
            type="file"
            className="plan-prehrane-input"
            accept="application/pdf"
            onChange={(e) => setDat(e.target.files[0])}
          />
          <button
            type="button"
            className="plan-prehrane-button"
            onClick={handlePosalji}
          >
            Pošalji
          </button>
        </form>
        <div className="plan-prehrane-table-container">
          <h3>Popis planova</h3>
          <table className="plan-prehrane-table">
            <thead>
              <tr>
                <th>Naziv</th>
                <th>Otvori</th>
                <th>Brisanje</th>
              </tr>
            </thead>
            <tbody>
              {planovi.map((plan) => (
                <tr key={plan.id}>
                  <td>{plan.naziv}</td>
                  <td>
                    {plan.URL && (
                      <a
                        href={`http://localhost:3001/${plan.URL.replace(
                          /\\/g,
                          "/"
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-otvori"
                      >
                        Otvori
                      </a>
                    )}
                  </td>
                  <td>
                    <a
                      href="#"
                      className="btn-otvori"
                      onClick={(e) => {
                        e.preventDefault();
                        handleObrisi(plan.id);
                      }}
                    >
                      Obriši
                    </a>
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

export default Plan_prehrane_voditelj;

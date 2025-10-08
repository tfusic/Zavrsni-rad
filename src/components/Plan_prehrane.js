import React, { useState } from "react";
import axios from "axios";
import { useEffect } from "react";

import "./components_css/Plan_prehrane.css";

const Plan_prehrane = () => {
  const [planovi, setPlanovi] = useState([]);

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

  return (
    <div>
      <div className="plan-prehrane-container">
        <h2>Planovi prehrane</h2>
        <div className="Text-container">
          <p>
            Ovdje možete preuzeti gotove planove prehrane koji su napravljeni od
            strane naših nutricionista.
          </p>
          <p>
            Ukoliko želite neki drugi plan prehrane ili posebno prilagođen Vama,
            molimo obratite nam se putem maila.
          </p>
        </div>
        <div className="plan-prehrane-table-container">
          <h3>Popis planova</h3>
          <table className="plan-prehrane-table">
            <thead>
              <tr>
                <th>Naziv</th>
                <th>Otvori</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Plan_prehrane;

import React, { useState } from "react";
import axios from "axios";
import { useEffect } from "react";

import "./components_css/Plan_treninga.css";

const Plan_treninga = () => {
  const [planovi, setPlanovi] = useState([]);

  const fetchPlanovi = async () => {
    try {
      const res = await axios.get(
        "http://localhost:3001/api/plan_treninga_dohvati"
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
      <div className="plan-treninga-container">
        <h2>Planovi treninga</h2>
        <div className="Text-container">
          <p>
            Ovdje možete preuzeti gotove planove treninga koji su napravljeni od
            strane naših trenera.
          </p>
          <p>
            Ukoliko želite neki drugi plan treninga ili posebno prilagođen Vama,
            molimo obratite nam se putem maila.
          </p>
        </div>
        <div className="plan-treninga-table-container">
          <h3>Popis planova</h3>
          <table className="plan-treninga-table">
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

export default Plan_treninga;

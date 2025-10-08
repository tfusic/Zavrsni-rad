import "./css_pocetna/Clanarine_detalji.css";
import { useNavigate } from "react-router-dom";

const Clanarine_detalji = () => {
  const navigate = useNavigate();

  return (
    <section className="sekcija">
      <div className="kartica">
        <h3>VIP</h3>
        <p>✔️ Vođenje evidencije o vlastitoj prehrani</p>
        <p>✔️ Vođenje evidencija o vlastitim treninzima</p>
        <section className="sekcija-cijena">
          <h3>Cijena</h3>
          <p>24,99€ mjesečno</p>
          <section className="sekcija-btn">
            <button
              className="btn-odaberi"
              id="vip-btn"
              onClick={() => navigate("/registracija?clanarina=vip")}
            >
              Odaberi
            </button>
          </section>
        </section>
      </div>
      <div className="kartica">
        <h3>Premium</h3>
        <p>✔️ Vođenje evidencije o vlastitoj prehrani</p>
        <p>✔️ Vođenje evidencija o vlastitim treninzima</p>
        <p>
          ✔️ Pregled gotovog plana prehrane napravljen od strane stručnih
          nutricionista
        </p>
        <p>✔️ Pregled gotovog plana treninga napravljen od stručnih trenera</p>
        <section className="sekcija-cijena">
          <h3>Cijena</h3>
          <p>39,99€ mjesečno</p>
          <section className="sekcija-btn">
            <button
              className="btn-odaberi"
              id="premium-btn"
              onClick={() => navigate("/registracija?clanarina=premium")}
            >
              Odaberi
            </button>
          </section>
        </section>
      </div>
    </section>
  );
};

export default Clanarine_detalji;

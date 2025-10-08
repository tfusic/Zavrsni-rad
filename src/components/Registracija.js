import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./components_css/Registracija.css";

const Registracija = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const clanarinaParam = queryParams.get("clanarina");

  const [odabranaClanarina, setOdabranaClanarina] = useState(
    clanarinaParam || ""
  );
  const [cijena, setCijena] = useState("");
  const [ime, setIme] = useState("");
  const [prezime, setPrezime] = useState("");
  const [email, setEmail] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [potvrdaLozinke, setPotvrdaLozinke] = useState("");
  const [toastPoruka, setToastPoruka] = useState("");
  const [toastTip, setToastTip] = useState("success");

  const prikaziToast = (poruka, tip = "success") => {
    setToastPoruka(poruka);
    setToastTip(tip);
    setTimeout(() => setToastPoruka(""), 1500);
  };

  useEffect(() => {
    if (odabranaClanarina === "vip") setCijena("24,99€ mjesečno");
    else if (odabranaClanarina === "premium") setCijena("39,99€ mjesečno");
    else setCijena("");
  }, [odabranaClanarina]);

  const potvrdaRegistracije = async (e) => {
    e.preventDefault();

    if (
      !ime ||
      !prezime ||
      !email ||
      !lozinka ||
      !potvrdaLozinke ||
      !odabranaClanarina
    ) {
      prikaziToast("Molimo ispunite sva polja!", "error");
      return;
    }

    if (lozinka !== potvrdaLozinke) {
      prikaziToast("Lozinke se ne podudaraju!", "error");
      return;
    }

    if (!odabranaClanarina) {
      prikaziToast("Molimo odaberite vrstu članarine!", "error");
      return;
    }

    let clanarinaTip;
    if (odabranaClanarina.toLowerCase() === "vip") {
      clanarinaTip = 1;
    } else if (odabranaClanarina.toLowerCase() === "premium") {
      clanarinaTip = 2;
    } else {
      clanarinaTip = null;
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
        prikaziToast("Registracija uspješna!", "success");
        setTimeout(() => {
          navigate("/");
        }, 1500);
      }
    } catch (error) {
      // Provjeri da li server šalje poruku o već postojećem emailu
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

  return (
    <div className="registracija-container">
      <h2>Registracija</h2>
      <form onSubmit={potvrdaRegistracije}>
        <label>Ime</label>
        <input
          type="text"
          placeholder="Ime"
          value={ime}
          onChange={(e) => setIme(e.target.value)}
          required
        />
        <label>Prezime</label>
        <input
          type="text"
          placeholder="Prezime"
          value={prezime}
          onChange={(e) => setPrezime(e.target.value)}
          required
        />
        <label>Email</label>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <label>Lozinka</label>
        <input
          type="password"
          placeholder="Lozinka"
          value={lozinka}
          onChange={(e) => setLozinka(e.target.value)}
          required
        />
        <label>Potvrdi lozinku</label>
        <input
          type="password"
          placeholder="Potvrdi lozinku"
          value={potvrdaLozinke}
          onChange={(e) => setPotvrdaLozinke(e.target.value)}
          required
        />
        <label>Odaberite članarinu:</label>
        <select
          className="clanarina-odabir"
          value={odabranaClanarina}
          onChange={(e) => setOdabranaClanarina(e.target.value)}
          required
        >
          <option value="">-- Odaberite --</option>
          <option value="vip">VIP</option>
          <option value="premium">Premium</option>
        </select>
        {cijena && <p className="cijena">Cijena: {cijena}</p>}

        <button type="submit">Registriraj se</button>
      </form>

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

export default Registracija;

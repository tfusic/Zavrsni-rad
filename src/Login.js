import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import axios from "axios";
import Registracija from "./components/Registracija";
import "../src/Login.css";

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [obnoviModal, setObnoviModal] = useState(false);
  const [tempUser, setTempUser] = useState(null);
  const [toastPoruka, setToastPoruka] = useState("");
  const [toastTip, setToastTip] = useState("success");
  const navigate = useNavigate();

  const prikaziToast = (poruka, tip = "success") => {
    setToastPoruka(poruka);
    setToastTip(tip);
    setTimeout(() => setToastPoruka(""), 1000);
  };

  const login = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:3001/api/login", {
        email,
        password,
      });

      const korisnik = res.data;

      // Ako je članarina istekla
      if (
        korisnik.role === "korisnik" &&
        korisnik.clanarina?.status === "istekla"
      ) {
        setTempUser(korisnik);
        setObnoviModal(true);
        return;
      }

      onLogin(korisnik);
      prikaziToast("Login uspješan!", "success");
      setTimeout(() => {
        prikaziToast("");
        navigate("/");
      }, 1000);
    } catch (err) {
      prikaziToast("Neispravni podaci!", "error");
    }
  };

  const obnoviClanarinu = async () => {
    try {
      const danas = new Date();
      const noviDatum = new Date();
      noviDatum.setMonth(danas.getMonth() + 1);

      await axios.post("http://localhost:3001/api/obnovi-clanarinu", {
        korisnikID: tempUser.id,
        vrstaClanarineID: tempUser.clanarina?.vrstaClanarineID,
        datumPlacanja: danas,
        datumIsteka: noviDatum,
      });

      onLogin({
        ...tempUser,
        clanarina: {
          status: "vazeca",
          vrstaClanarineID: tempUser.clanarina?.vrstaClanarineID,
        },
      });
      prikaziToast("Članarina obnovljena i login uspješan!");
      setTimeout(() => {
        prikaziToast("");
        navigate("/");
      }, 1000);
    } catch (err) {
      prikaziToast("Greška kod obnove članarine", "error");
    }
  };
  return (
    <div className="wrapper">
      <form className="forma" onSubmit={login}>
        <h2 className="naslov">Prijava</h2>
        <input
          className="inputi"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <br />
        <input
          className="inputi"
          type="password"
          placeholder="Lozinka"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <br />
        <button className="btn-prijava" type="submit">
          Prijavi se
        </button>
        <p className="registracija-tekst">
          <span className="registracija-obicno"> Nemate račun? </span>
          <Link to="/registracija" className="registracija-link">
            Registrirajte se
          </Link>
        </p>

        {obnoviModal && (
          <div className="modal-backdrop">
            <div
              className="modal-content"
              role="dialog"
              aria-modal="true"
              aria-labelledby="modalNaslov"
              aria-describedby="modalOpis"
            >
              <h3 id="modalNaslov">Obnova članarine</h3>
              <p id="modalOpis">
                Vaša članarina je istekla. Želite li je obnoviti?
              </p>
              <div>
                <button className="btn-obnovi" onClick={obnoviClanarinu}>
                  Da
                </button>
                <button
                  className="btn-obnovi"
                  onClick={() => setObnoviModal(false)}
                >
                  Ne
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
      </form>
    </div>
  );
};

export default Login;

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import O_nama from "./O_nama";
import Clanarine_detalji from "./Clanarine_detalji";
import Treninzi from "../components/Treninzi";
import Sprave from "../components/Sprave";
import Prehrana from "../components/Prehrana";
import Plan_prehrane from "../components/Plan_prehrane";
import Plan_treninga from "../components/Plan_treninga";
import Profil from "../components/Profil";
import "./css_pocetna/Pocetna.css";
import Plan_prehrane_voditelj from "../components/Plan_prehrane_voditelj";
import Plan_treninga_voditelj from "../components/Plan_treninga_voditelj";
import Pregled_clanova from "../components/Pregled_clanova";
import Clanovi from "../components/Clanovi";

const Pocetna = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [sekcija, setSekcija] = useState("pocetna");
  const [navDropdownOpen, setNavDropdownOpen] = useState(false);
  const [navDropdownName, setNavDropdownName] = useState(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  console.log("User:", user);
  console.log("User detalji:", JSON.stringify(user));

  return (
    <div className="pocetna">
      <header className="navbar">
        <div
          className="logo"
          onClick={() => setSekcija("pocetna")}
          style={{ cursor: "pointer" }}
        >
          FIT CLUB
        </div>
        <nav>
          <button onClick={() => setSekcija("pocetna")} className="nav-btn">
            Početna
          </button>
          <button onClick={() => setSekcija("onama")} className="nav-btn">
            O nama
          </button>
          <button onClick={() => setSekcija("clanarine")} className="nav-btn">
            Članarine
          </button>

          {user && user.role === "korisnik" && (
            <>
              <div
                className="nav-dropdown"
                onMouseEnter={() => setNavDropdownName("prehrana")}
                onMouseLeave={() => setNavDropdownName(null)}
              >
                <button className="nav-btn">Prehrana</button>
                {navDropdownName === "prehrana" && (
                  <div className="dropdown-menu">
                    <button onClick={() => setSekcija("prehrana")}>
                      Moja prehrana
                    </button>
                    {user.clanarina?.vrstaClanarineID === 2 && (
                      <button onClick={() => setSekcija("plan_prehrane")}>
                        Plan prehrane
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div
                className="nav-dropdown"
                onMouseEnter={() => setNavDropdownName("treninzi")}
                onMouseLeave={() => setNavDropdownName(null)}
              >
                <button className="nav-btn">Treninzi</button>
                {navDropdownName === "treninzi" && (
                  <div className="dropdown-menu">
                    <button onClick={() => setSekcija("treninzi")}>
                      Moji treninzi
                    </button>
                    {user.clanarina?.vrstaClanarineID === 2 && (
                      <button onClick={() => setSekcija("plan_treninga")}>
                        Plan treninga
                      </button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
          {user && user.role === "voditelj" && (
            <div>
              <button onClick={() => setSekcija("sprave")} className="nav-btn">
                Pregled sprava
              </button>
              <button
                onClick={() => setSekcija("plan_treninga_voditelj")}
                className="nav-btn"
              >
                Plan treninga
              </button>
              <button
                onClick={() => setSekcija("plan_prehrane_voditelj")}
                className="nav-btn"
              >
                Plan prehrane
              </button>
              <button
                onClick={() => setSekcija("pregled_clanova")}
                className="nav-btn"
              >
                Pregled članova
              </button>
            </div>
          )}
        </nav>

        {user ? (
          <div
            className="user-dropdown"
            onMouseEnter={() => setUserDropdownOpen(true)}
            onMouseLeave={() => setUserDropdownOpen(false)}
          >
            {user.ime} {user.prezime}
            {userDropdownOpen && (
              <div className="dropdown-menu user-dropdown-menu">
                <button
                  className="btn-user-dropdown"
                  onClick={() => setSekcija("profil")}
                >
                  Profil
                </button>
                <button
                  className="btn-user-dropdown"
                  onClick={() => {
                    onLogout();
                    setUserDropdownOpen(false);
                    setSekcija("pocetna");
                    navigate("/");
                  }}
                >
                  Odjava
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="login-btn" onClick={() => navigate("/login")}>
            Prijava
          </button>
        )}
      </header>

      {/* Sekcije */}
      {sekcija === "pocetna" && (
        <>
          <section className="sredina">
            <div className="sredina-text">
              <h1>Transformiraj svoje tijelo</h1>
              <p>
                Pridruži se najboljem fitness centru u gradu. Treniraj pametno,
                treniraj s nama.
              </p>
              <button
                className="saznaj_vise-btn"
                onClick={() => setSekcija("clanarine")}
              >
                Saznaj više
              </button>
            </div>
          </section>

          <section className="programs" id="programi">
            <div className="program-card">
              <h3>Članarine</h3>
              <p>
                Mjesečne članarine koje nude razne pogodnosti i mogućnost za
                veliki napredak.
              </p>
            </div>
            <div className="program-card">
              <h3>Individualni treninzi</h3>
              <p>Rad 1-na-1 s osobnim trenerom koji prati tvoj napredak.</p>
            </div>
            <div className="program-card">
              <h3>Program za prehranu i treninge</h3>
              <p>Stručno osmišljeni treninzi i prehrana za izgradnju mišića.</p>
            </div>
          </section>
        </>
      )}

      {sekcija === "onama" && <O_nama />}
      {sekcija === "clanarine" && <Clanarine_detalji />}
      {sekcija === "treninzi" && user && <Treninzi user={user} />}
      {sekcija === "sprave" && user && <Sprave />}
      {sekcija === "prehrana" && user && <Prehrana user={user} />}
      {sekcija === "plan_prehrane" && user && <Plan_prehrane />}
      {sekcija === "plan_treninga" && user && <Plan_treninga />}
      {sekcija === "profil" && user && <Profil user={user} />}
      {sekcija === "plan_prehrane_voditelj" && user && (
        <Plan_prehrane_voditelj />
      )}
      {sekcija === "plan_treninga_voditelj" && user && (
        <Plan_treninga_voditelj />
      )}
      {sekcija === "pregled_clanova" && user && <Clanovi />}
    </div>
  );
};

export default Pocetna;

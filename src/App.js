import { Routes, Route } from "react-router-dom";
import { useState } from "react";
import Pocetna from "./comps_Pocetna/Pocetna";
import Login from "./Login";
import Registracija from "./components/Registracija";

const App = () => {
  const [user, setUser] = useState(null);

  return (
    <Routes>
      <Route
        path="/"
        element={<Pocetna user={user} onLogout={() => setUser(null)} />}
      />
      <Route path="/login" element={<Login onLogin={setUser} />} />
      <Route path="/registracija" element={<Registracija />} />
      <Route
        path="*"
        element={<Pocetna user={user} onLogout={() => setUser(null)} />}
      />
    </Routes>
  );
};

export default App;

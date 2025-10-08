import "./css_pocetna/O_nama.css";

const O_nama = () => {
  return (
    <section className="sekcija">
      <div className="kartica">
        <h3>O nama</h3>
        <p>
          Dobrodošli u Fit Club — mjesto gdje vaša dobrobit i zdravlje dolaze na
          prvo mjesto!
        </p>
        <p>
          Naša misija je pružiti vrhunske usluge i podršku u ostvarenju vaših
          fitness ciljeva, bilo da želite smršaviti, ojačati tijelo ili
          jednostavno ostati aktivni i zdravi. S ponosom nudimo modernu opremu,
          stručne trenere i prijateljsku atmosferu u kojoj ćete se osjećati
          motivirano i sigurno.
        </p>
        <p>
          Vjerujemo da je zdrav život stil života, a ne samo cilj. Zato smo tu
          da vas podržimo na svakom koraku vašeg puta prema boljoj verziji sebe.
        </p>
        <p>Pridružite nam se i postanite dio naše Fit Club zajednice!</p>
      </div>
      <div className="kartica2">
        <h3>Kontakt</h3>
        <p className="opis">Adresa:</p>
        <p>Random 123, 0000 Random</p>
        <p className="opis">Email: </p>
        <p>fitclub@fit.net</p>
        <p className="opis">Tel: </p>
        <p>01 000-0000</p>
      </div>
      <div className="kartica2">
        <h3>Radno vrijeme</h3>
        <p className="opis"> Pon-Pet:</p>
        <p>08:00 - 22:00</p>
        <p className="opis"> Subota: </p>
        <p>10:00 - 22:00</p>
        <p className="opis"> Nedjelja: </p>
        <p>10:00 - 17:00</p>
      </div>
    </section>
  );
};

export default O_nama;

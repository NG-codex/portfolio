import { contacts, profil, projets, services } from './contenu';
import Vitrine from './Vitrine';

export default function Page() {
  return (
    <>
      <a className="evitement" href="#contenu">Aller au contenu</a>
      <header className="bande entete">
        <a className="nom" href="#">{profil.nom}</a>
        <nav aria-label="Navigation principale">
          <a href="#projets">Projets</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="contenu">
        <section className="bande accueil">
          <div>
            <h1>{profil.titre}</h1>
            <p className="intro">{profil.intro}</p>
            <p className="actions">
              <a className="bouton" href="#contact">Me contacter</a>
              <a className="lien" href="#projets">Voir les projets</a>
            </p>
          </div>
          <Vitrine />
        </section>

        <section className="bande projets" id="projets">
          <h2>Projets</h2>
          <ul>
            {projets.map((p) => (
              <li key={p.titre}>
                {p.image ? (
                  <img src={p.image} alt="" loading="lazy" />
                ) : (
                  <div className="sans-image" aria-hidden="true"><i /></div>
                )}
                <h3>{p.titre}</h3>
                <p>{p.texte}</p>
                {p.lien ? (
                  <a className="lien" href={p.lien} aria-label={`Voir le projet ${p.titre}`}>Voir le projet</a>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <section className="bande services" id="services">
          <h2>Ce que je peux faire pour vous</h2>
          <dl>
            {services.map((s) => (
              <div key={s.titre}>
                <dt>{s.titre}</dt>
                <dd>{s.texte}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="bande apropos" id="a-propos">
          <h2>À propos</h2>
          <div>{profil.aPropos.map((t) => <p key={t}>{t}</p>)}</div>
        </section>

        <section className="bande contact" id="contact">
          <h2>Parlons de votre projet</h2>
          {contacts.length > 0 ? (
            <ul>
              {contacts.map((c) => (
                <li key={c.nom}><span>{c.nom}</span><a href={c.lien}>{c.texte}</a></li>
              ))}
            </ul>
          ) : (
            <p>[E-mail, LinkedIn, GitHub : à compléter]</p>
          )}
        </section>
      </main>

      <footer className="bande pied">{profil.nom}, {profil.metier.toLowerCase()}</footer>
    </>
  );
}

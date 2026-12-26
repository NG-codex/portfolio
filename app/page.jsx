import Apercu from './Apercu';
import Bascule from './Bascule';
import { contacts, profil, projets, services } from './contenu';
import Rue from './Rue';
import Vitrine from './Vitrine';

export default function Page() {
  return (
    <>
      <a className="evitement" href="#contenu">Aller au contenu</a>
      <Rue />
      <header className="bande entete">
        <a className="nom" href="#accueil">{profil.nom}</a>
        <nav aria-label="Navigation principale">
          <a href="#projets">Projets</a>
          <a className="large" href="#services">Services</a>
          <a href="#contact">Contact</a>
          <Bascule />
        </nav>
      </header>

      <main id="contenu">
        <section className="bande accueil arret" id="accueil" data-arret="accueil" data-pos="haut">
          <div className="pose">
            <div className="fiche nue">
              <h1>{profil.titre}</h1>
              <p className="intro">{profil.intro}</p>
              <p className="actions">
                <a className="bouton" href="#contact">Me contacter</a>
                <a className="lien" href="#projets">Voir les projets</a>
              </p>
              <p className="indice">Faites défiler pour parcourir la rue</p>
            </div>
            <Vitrine />
          </div>
        </section>

        <section className="bande projets" id="projets">
          <h2>Projets</h2>
          <ul>
            {projets.map((p, i) => (
              <li key={p.cle} className="arret" data-arret={p.cle} data-cote={i % 2 ? 'droite' : 'gauche'}>
                <div className="pose">
                  <article className="fiche">
                    {p.image ? (
                      <img src={p.image} alt="" loading="lazy" />
                    ) : (
                      <div className="sans-image" aria-hidden="true"><i /></div>
                    )}
                    <p className="rang">Projet {i + 1} sur {projets.length}</p>
                    <h3>{p.titre}</h3>
                    <p>{p.texte}</p>
                    {p.lien ? (
                      <a className="lien" href={p.lien} aria-label={`Voir le projet ${p.titre}`}>Voir le projet</a>
                    ) : null}
                    {p.capture ? <Apercu titre={p.titre} image={p.image} /> : null}
                  </article>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="bande services arret" id="services" data-arret="services" data-cote="droite">
          <div className="pose">
            <div className="fiche">
              <h2>Ce que je peux faire pour vous</h2>
              <dl>
                {services.map((s) => (
                  <div key={s.titre}>
                    <dt>{s.titre}</dt>
                    <dd>{s.texte}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="bande apropos arret" id="a-propos" data-arret="apropos" data-cote="gauche">
          <div className="pose">
            <div className="fiche">
              <h2>À propos</h2>
              <div>{profil.aPropos.map((t) => <p key={t}>{t}</p>)}</div>
            </div>
          </div>
        </section>

        <section className="bande contact arret" id="contact" data-arret="contact" data-cote="droite">
          <div className="pose">
            <div className="fiche">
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
            </div>
          </div>
        </section>
      </main>

      <footer className="bande pied">{profil.nom}, {profil.metier.toLowerCase()}</footer>
    </>
  );
}

import Apercu from './Apercu';
import Bascule from './Bascule';
import { contenu } from './contenu';
import Demo from './Demo';
import Rue from './Rue';
import { ui } from './textes';
import Vitrine from './Vitrine';

function Cv({ t, cv }) {
  return (
    <p className="cv">
      {t.cv}{' '}
      {cv.map((c) => (
        <a key={c.code} href={c.href} download lang={c.code} hrefLang={c.code}>{c.nom}</a>
      ))}
    </p>
  );
}

// La page entière, dans une langue.
export default function Site({ langue }) {
  const t = ui[langue];
  const { profil, projets, services, contacts, cv, liens, photo, whatsapp } = contenu(langue);
  return (
    <>
      <a className="evitement" href="#contenu">{t.sauter}</a>
      <Rue langue={langue} />
      <header className="bande entete">
        <a className="nom" href="#accueil">{profil.nom}</a>
        <nav aria-label={t.navigation}>
          <a href="#projets">{t.projets}</a>
          <a className="large" href="#services">{t.services}</a>
          <a href="#contact">{t.contact}</a>
          <a className="langue" href={t.autre.href} lang={t.autre.code} hrefLang={t.autre.code} aria-label={t.autre.nom}>{t.autre.court}</a>
          <Bascule langue={langue} />
        </nav>
      </header>

      <main id="contenu">
        <section className="bande accueil arret" id="accueil" data-arret="accueil" data-pos="haut">
          <div className="pose">
            <div className="fiche nue">
              <h1>
                {profil.titre.split(/(?<=\.) /).map((phrase) => <span key={phrase}>{phrase} </span>)}
              </h1>
              <p className="intro">{profil.intro}</p>
              <p className="actions">
                <a className="bouton" href={whatsapp.lien} target="_blank" rel="noopener">{whatsapp.texte}</a>
                <a className="lien" href="#projets">{t.voirProjets}</a>
              </p>
              <p className="indice">{t.indice}</p>
            </div>
            <Vitrine t={t} />
          </div>
        </section>

        <section className="bande projets" id="projets">
          <h2>{t.projets}</h2>
          <ul>
            {projets.map((p, i) => (
              <li key={p.cle} className={p.vedette ? 'arret vedette' : 'arret'} data-arret={p.cle} data-cote={i % 2 ? 'droite' : 'gauche'}>
                <div className="pose">
                  <article className="fiche">
                    <div className="visuel">
                      <img src={p.image} alt="" width={p.taille[0]} height={p.taille[1]} loading="lazy" decoding="async" />
                      {p.dessin ? <span className="etiquette">{t.enCours}</span> : null}
                    </div>
                    <div className="texte">
                    <p className="rang">{t.rang(i + 1, projets.length)}</p>
                    <h3>{p.titre}</h3>
                    <p>{p.texte}</p>
                    <p className="outils">{p.outils}</p>
                    {p.lien ? (
                      <a className="lien" href={p.lien} aria-label={`${t.voirProjet} : ${p.titre}`}>{t.voirProjet}</a>
                    ) : null}
                    {p.video || p.captures ? (
                      <div className="suite">
                        {p.video ? <Demo langue={langue} titre={p.titre} video={p.video} /> : null}
                        {p.captures ? <Apercu langue={langue} titre={p.titre} captures={p.captures} /> : null}
                      </div>
                    ) : null}
                    </div>
                  </article>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="bande services arret" id="services" data-arret="services" data-cote="droite">
          <div className="pose">
            <div className="fiche">
              <h2>{t.titreServices}</h2>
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
              <h2>
                {photo ? (
                  <img className="portrait" src={photo.src} alt={profil.photoAlt} width={photo.largeur} height={photo.hauteur} loading="lazy" decoding="async" />
                ) : null}
                {t.aPropos}
              </h2>
              <div>
                {profil.aPropos.map((x) => <p key={x}>{x}</p>)}
                <ol className="etapes" aria-label={t.etapes}>
                  {profil.etapes.map((e) => <li key={e}>{e}</li>)}
                </ol>
                <p className="reponse">{t.reponse}</p>
                <p className="cv">
                  {t.liens}{' '}
                  {liens.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener me">{l.nom}</a>)}
                </p>
                <Cv t={t} cv={cv} />
              </div>
            </div>
          </div>
        </section>

        <section className="bande contact arret" id="contact" data-arret="contact" data-cote="droite">
          <div className="pose">
            <div className="fiche">
              <h2>{t.titreContact}</h2>
              <p className="reponse">{t.reponse}</p>
              <ul>
                {contacts.map((c) => (
                  <li key={c.nom}>
                    {c.bouton ? (
                      <a className="bouton" href={c.lien} target="_blank" rel="noopener">{c.texte}</a>
                    ) : (
                      <><span>{c.nom}</span><a href={c.lien}>{c.texte}</a></>
                    )}
                  </li>
                ))}
                <li>
                  <span>{t.cvCourt}</span>
                  {cv.map((c) => (
                    <a key={c.code} href={c.href} download lang={c.code} hrefLang={c.code}>{c.nom}</a>
                  ))}
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="bande pied">{profil.nom}, {profil.metier.toLowerCase()}</footer>
    </>
  );
}

import Backdrop from '../components/Backdrop'
import { advantages, company, img, insights, notABroker, partner, solutions } from '../content'

export function Solutions() {
  return (
    <section id="solutions" className="section solutions">
      <Backdrop kind="prism" />
      <div className="wrap">
        <p className="eyebrow">Solutions</p>
        <h2 className="h2">From the data center to the last mile</h2>
        <ul className="sol-grid">
          {solutions.map((s) => (
            <li key={s.id} className="sol reveal">
              <h3>{s.name}</h3>
              <p className="muted">{s.lead}</p>
              <ul className="ticks">
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p className="chips">
                <span className="chips-label">Built with</span>
                {s.uses.map((u) => (
                  <span key={u}>{u}</span>
                ))}
              </p>
              <a className="more" href={s.url}>
                Read the {s.name.toLowerCase()} solution
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Why() {
  return (
    <section id="why" className="section why">
      <Backdrop kind="rings" />
      <div className="wrap">
        <p className="eyebrow">Why OptikWave</p>
        <h2 className="h2">{company.founded}. Built to deliver, not to broker.</h2>
        <div className="why-grid">
          <div className="why-text">
            {notABroker.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <p className="muted">{company.about}</p>
          </div>
          <ul className="adv">
            {advantages.map((a) => (
              <li key={a.title} className="reveal">
                <img src={img(a.img)} alt="" loading="lazy" width="540" height="420" />
                <div>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function Partners() {
  return (
    <section id="partners" className="section partners">
      <Backdrop kind="fringes" />
      <div className="wrap">
        <p className="eyebrow">Partner program</p>
        <h2 className="h2">Sell open optical transport with us</h2>
        <p className="lead">{partner.lead}</p>
        <ol className="steps3">
          {partner.steps.map((s, i) => (
            <li key={s.title}>
              <span className="step-no">{String(i + 1).padStart(2, '0')}</span>
              <strong>{s.title}</strong>
              <span>{s.text}</span>
            </li>
          ))}
        </ol>
        <div className="partner-grid">
          <ul className="benefits">
            {partner.benefits.map((b) => (
              <li key={b.title}>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </li>
            ))}
          </ul>
          <div className="looking">
            <h3>We are looking for</h3>
            <ul className="ticks">
              {partner.lookingFor.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <a className="btn" href={`mailto:${company.email}?subject=${encodeURIComponent('Partner program application')}`}>
              Apply to the partner program
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Insights() {
  return (
    <section id="insights" className="section insights">
      <div className="wrap">
        <p className="eyebrow">Insights</p>
        <h2 className="h2">Notes from the optical layer</h2>
        <ul className="post-grid">
          {insights.map((p) => (
            <li key={p.slug}>
              <a href={p.url}>
                <img src={img(p.img)} alt="" loading="lazy" width="740" height="416" />
                <span>{p.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <section id="contact" className="section contact">
      <Backdrop kind="converge" />
      <div className="wrap contact-card">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 className="h2">Talk to an optical engineer</h2>
          <p className="lead">Tell us the distance, the services and the capacity you need. We answer with a link design.</p>
        </div>
        <div className="contact-ways">
          <a className="way" href={`mailto:${company.email}`}>
            <span>Email sales</span>
            <strong>{company.email}</strong>
          </a>
          <a className="way" href={company.phoneHref}>
            <span>Call Singapore</span>
            <strong>{company.phone}</strong>
          </a>
        </div>
      </div>
    </section>
  )
}

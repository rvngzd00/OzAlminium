import { dual } from '../lib/shared'
import { Icon, Logo } from './ui'
import Forms from './Forms'
import maps from '../cms/maps.json'

function Social() {
  return (
    <div className="social">
      {['instagram', 'whatsapp'].map((name, i) => (
        <a
          key={name}
          href={i ? 'https://wa.me/994702386638' : 'https://www.instagram.com/ozaluminum/'}
          aria-label={i ? 'WhatsApp' : 'Instagram'}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={'/' + name + '.svg'} width="22" height="22" alt="" />
        </a>
      ))}
    </div>
  )
}
function Channels({ d }) {
  return (
    <div className="channels">
      {d.phones.map((p) => (
        <a key={p} href={'tel:' + p.replaceAll(' ', '')}>
          {p}
        </a>
      ))}
      <a href={'mailto:' + d.email}>{d.email}</a>
    </div>
  )
}
export function Footer({ d, links }) {
  return (
    <footer>
      <div className="wrap">
        <div className="between">
          <Logo l={d.l} />
          <nav>
            {[7, 2, 3, 8].map((i) => (
              <a key={i} href={links[i].href}>
                {links[i].title}
              </a>
            ))}
          </nav>
          <Social />
        </div>
        <div className="between">
          <span>© {new Date().getFullYear()} ÖZALUMINUM</span>
          <Channels d={d} />
        </div>
      </div>
    </footer>
  )
}
export function Contact({ d, home = false }) {
  const t = dual(d.l)
  return (
    <section className={'inquiry ' + (home ? 'section' : 'bottom')}>
      <div className="wrap contact">
        <div className="contactIntro">
          {home && <span className="eyebrow">{d.nav[8]}</span>}
          <h2>
            {t('Layihənizi birlikdə', 'Let’s shape')} <em>{t('formalaşdıraq.', 'your project.')}</em>
          </h2>
          <p>
            {t(
              'Layihənin ünvanını və düşündüyünüz fasad, pəncərə və ya qapı sistemini qeyd edin. Seçimləri birlikdə müzakirə edək.',
              'Tell us where you’re building and which façade, window or door systems you’re considering. We’ll discuss the options with you.',
            )}
          </p>
          <Channels d={d} />
          <Social />
        </div>
        <Forms
          l={d.l}
          services={d.services.map(({ id, label }) => ({ id, label }))}
          finishes={d.finishes}
        />
      </div>
      <div className="wrap places">
        {d.locations.map(({ label, address }, i) => (
          <article key={label}>
            <div className="between">
              <h3>{label}</h3>
              <a
                className="textlink"
                target="_blank"
                rel="noopener noreferrer"
                href={'https://www.google.com/maps/dir/?api=1&destination=' + maps[i].destination}
              >
                <Icon name="pin" size={18} />
                {t('Marşrut', 'Directions')}
              </a>
            </div>
            <p>{address}</p>
            <iframe
              title={label + ' · Google Maps'}
              loading="lazy"
              src={maps[i].embed}
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </article>
        ))}
      </div>
    </section>
  )
}

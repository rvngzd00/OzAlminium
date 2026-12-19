import { Action, Photo } from './ui'
import { brief } from '../lib/shared'
import { Index, Gallery } from './Index'
import Lab from './Lab'
import { Partners, Testimonials, Reveal } from './Editorial'
import { Contact } from './Contact'
export { Footer } from './Contact'
function Heading({ over, title, link, href }) {
  return (
    <div className="sectionHead between">
      <div>
        {over && <span className="eyebrow">{over}</span>}
        <h2>{title}</h2>
      </div>
      {link && (
        <Action plain href={href}>
          {link}
        </Action>
      )}
    </div>
  )
}
function Related({ items, title }) {
  return (
    items.length > 0 && (
      <section className="related">
        <h2>{title}</h2>
        <div>
          {items.map((s) => (
            <a key={s.id} className="row" href={s.path}>
              {s.label || s.title}
              {s.photos?.[0] && <Photo image={s.photos[0]} sizes="100px" />}
            </a>
          ))}
        </div>
      </section>
    )
  )
}
function Detail({ item: r, data: d, l, t, path }) {
  const service = path.startsWith('solutions/'),
    docs = d.documents.filter((doc) => doc.serviceId === r.id)
  const others = service
    ? d.services.filter((s) => s.id !== r.id && s.group === r.group)
    : d.projects.filter((p) => p.id !== r.id && p.serviceIds.some((id) => r.serviceIds.includes(id)))
  return (
    <div className="wrap bottom">
      {service ? (
        <div className="detail serviceCopy">
          <div>
            <span className="eyebrow">{r.group}</span>
            <p>
              {r.description ||
                t(
                  'Bu xidmət üzrə ətraflı məlumat hazırlanır. Layihənizlə bağlı sualları bizə göndərə bilərsiniz.',
                  'Details for this service are being prepared. Send us your project questions.',
                )}
            </p>
          </div>
          <div className="serviceInquiry">
            <Action href={brief(l, r.id)}>{t('Layihə sorğusu', 'Project inquiry')}</Action>
            <Action plain href={'/' + l + '/interactive-lab'}>
              {d.nav[3]}
            </Action>
          </div>
        </div>
      ) : (
        <>
          <Gallery visual={r.visual} photos={r.photos} l={l} />
          <div className="detail context">
            <div>
              <span className="eyebrow">{t('Ünvan', 'Location')}</span>
              <p>{r.location}</p>
              <Action href={brief(l, r.serviceIds[0])}>{t('Layihə sorğusu', 'Project inquiry')}</Action>
            </div>
            <div>
              {r.description && (
                <>
                  <h2>{t('Obyekt haqqında', 'Property context')}</h2>
                  <p>{r.description}</p>
                </>
              )}
              {r.scope && (
                <>
                  <h2>{t('Görülən işlər', 'Scope of work')}</h2>
                  <p>{r.scope}</p>
                </>
              )}
              <span className="eyebrow">{t('Layihə üzrə həllər', 'Associated solutions')}</span>
              <div className="serviceLinks">
                {d.services
                  .filter((s) => r.serviceIds.includes(s.id))
                  .map((s) => (
                    <a key={s.id} href={s.path}>
                      {s.label}
                    </a>
                  ))}
              </div>
            </div>
          </div>
        </>
      )}
      {service && r.features.length > 0 && (
        <section className="related">
          <h2>{t('Xüsusiyyətlər', 'Features')}</h2>
          <ul>
            {r.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      )}
      {docs.length > 0 && (
        <section className="related">
          <h2>{t('Texniki sənədlər', 'Technical documents')}</h2>
          <div>
            {docs.map((doc) => (
              <a key={doc.id} href={doc.path}>
                {doc.title} · {doc.revision} · {doc.publishedAt}
              </a>
            ))}
          </div>
        </section>
      )}
      {service && (
        <Related
          title={t('Əlaqəli layihələr', 'Related projects')}
          items={d.projects.filter((p) => p.serviceIds.includes(r.id))}
        />
      )}
      <Related
        title={service ? t('Digər həllər', 'Other solutions') : t('Digər layihələr', 'Other projects')}
        items={others.slice(0, 3)}
      />
    </div>
  )
}
function Experience({ d, t, l, about = false }) {
  return (
    <section className="wrap experience section" id="company">
      <figure className="composition">
        <Photo image={d.services[0].photos[0]} priority={about} />
        <Photo image={d.services[7].photos[0]} sizes="(max-width:700px) 36vw,18vw" />
      </figure>
      <div>
        <span className="eyebrow">ÖZALUMINUM · {t('Bakı', 'Baku')}</span>
        <h2>
          {t('Fasaddan', 'From façade')} <em>{t('detala.', 'to detail.')}</em>
        </h2>
        <p>
          {t(
            'Bakıda yaşayış və kommersiya binaları üçün alüminium və şüşə sistemləri ilə işləyirik. Fasad üzlüklərindən interyer arakəsmələrinə qədər hər həlli binanın memarlığına uyğun seçirik.',
            'We work with aluminium and glass for homes and commercial buildings in Baku. From exterior cladding to interior partitions, we select each system to suit the architecture.',
          )}
        </p>
        <Action plain href={'/' + l + (about ? '/solutions' : '/about')}>
          {d.nav[about ? 1 : 7]}
        </Action>
      </div>
    </section>
  )
}
function Company({ d, l }) {
  return (
    <>
      <Partners logos={d.logos} l={l} />
      <Testimonials records={d.testimonials} portrait={d.portrait} l={l} />
    </>
  )
}
export function Body(ctx) {
  const { i, l, t, data: d, links, item, title, path } = ctx
  const projects = d.projects,
    services = d.services,
    options = services.map(({ id, label }) => ({ id, label }))
  const projectView = (compact = false) => (
    <Index
      l={l}
      records={compact ? [projects[0], projects[5], projects[9], projects[1]] : projects}
      groups={options.filter((s) => projects.some((p) => p.serviceIds.includes(s.id)))}
      projects
      compact={compact}
    />
  )
  const selected = (
    <section className="wrap section">
      <Heading
        over={t('Portfolio', 'Portfolio')}
        title={t('Seçilmiş layihələr', 'Selected projects')}
        link={t('Bütün layihələr', 'All projects')}
        href={links[2].href}
      />
      {projectView(true)}
    </section>
  )
  const lab = (n) => (
    <Lab
      l={l}
      mode={n}
      services={services}
      showroom={d.showroom}
      projects={projects.map(({ path, title, photos, serviceIds, visual }) => ({
        path,
        title,
        photo: photos[0],
        serviceIds,
        visual,
      }))}
      links={links}
      finishes={d.finishes}
      assembly={d.assembly}
    />
  )
  if (!i)
    return (
      <>
        <Reveal />
        <Experience d={d} t={t} l={l} />
        <section className="servicesBand section">
          <div className="wrap">
            <Heading
              title={t('Memarlıq həlləri', 'Architectural solutions')}
              link={t('Bütün həllər', 'All solutions') + ' (18)'}
              href={links[1].href}
            />
            <Index
              l={l}
              records={[5, 1, 6, 3, 2, 7].map((n) => services[n])}
              groups={d.groups}
              compact
            />
          </div>
        </section>
        {lab(4)}
        {selected}
        <section className="panel section materialStory">
          <div className="wrap detail">
            <Photo image={services[11].photos[0]} />
            <div>
              <span className="eyebrow">{d.nav[3]}</span>
              <h2>
                {t('Materiala', 'A closer look')} <em>{t('yaxından baxış', 'at materials')}</em>
              </h2>
              <p>
                {t(
                  'Profil kəsiklərinə və şourum nümunələrinə yaxından baxın. Layihəniz üçün fasad üzlüyü seçin.',
                  'Inspect profile sections and showroom samples up close. Choose a façade surface for your project.',
                )}
              </p>
              <div className="actions">
                <Action href={links[5].href + '#model'} icon="cube">
                  {t('Profili 3D-də aç', 'Explore in 3D')}
                </Action>
                <Action plain href={links[6].href}>
                  {d.nav[6]}
                </Action>
              </div>
            </div>
          </div>
        </section>
        <Company d={d} l={l} />
        <Contact d={d} home />
      </>
    )
  const isService = path.startsWith('solutions/')
  const cover = isService && item.photos[0]
  const parent = path.includes('/') ? links.find((link) => link.path === path.split('/')[0]) : null
  return (
    <>
      <Reveal />
      <div
        className={
          'wrap lead' + (isService ? ' serviceCover' : '') + (i > 3 && i < 7 ? ' toolLead' : '')
        }
      >
        <div>
          <nav className="crumb" aria-label={t('Səhifə yolu', 'Breadcrumb')}>
            <a href={'/' + l}>{d.nav[0]}</a>
            {parent && (
              <>
                {' '}
                / <a href={parent.href}>{parent.title}</a>
              </>
            )}{' '}
            / {title}
          </nav>
          <h1>{title}</h1>
          {i === 1 && (
            <p>
              {t(
                'Fasaddan interyerə qədər 18 həll. Binanız üçün uyğun sistemi tapın.',
                'Browse 18 solutions for building envelopes, entrances and interiors.',
              )}
            </p>
          )}
          {i === 2 && (
            <p>
              {t(
                'Yaşayış, ictimai və kommersiya məkanlarında tətbiq olunan həlləri araşdırın.',
                'Explore how the systems come together in homes, public buildings and commercial spaces.',
              )}
            </p>
          )}
        </div>
        {cover && <Photo image={cover} priority />}
        {isService && !cover && <div className="sheetSample" aria-hidden="true" />}
      </div>
      {item && <Detail {...ctx} />}
      {i === 1 && (
        <>
          <div className="wrap bottom">
            <Index l={l} records={services} groups={d.groups} />
          </div>
          {selected}
        </>
      )}
      {i === 2 && <div className="wrap bottom">{projectView()}</div>}
      {i >= 3 && i <= 6 && lab(i)}
      {i === 7 && (
        <>
          <Experience d={d} l={l} t={t} about />
          <section className="panel section">
            <div className="wrap detail">
              <Photo
                image={d.showroom.find((p) => p.id === 'gallery-39') || services[5].photos[0]}
                priority
              />
              <div>
                <h2>{t('İş prinsiplərimiz', 'How we work')}</h2>
                <div className="principles">
                  {d.advantages.map((a) => (
                    <div key={a}>{a}</div>
                  ))}
                </div>
                {d.statistics.map((s) => (
                  <p key={s.id}>
                    {s.value} {s.label} · {s.asOf}
                  </p>
                ))}
                <Action href={links[8].href}>{t('Şourumla əlaqə', 'Contact our showroom')}</Action>
              </div>
            </div>
          </section>
          <Company d={d} l={l} />
        </>
      )}
      {i === 8 && <Contact d={d} />}
    </>
  )
}

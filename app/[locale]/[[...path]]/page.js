import { notFound } from 'next/navigation'
import { paths, pages, content, base, preview } from '../../../lib/content'
import { dual } from '../../../lib/shared'
import Header from '../../../components/Header'
import Hero from '../../../components/Hero'
import { CTA } from '../../../components/ui'
import { Body, Footer } from '../../../components/Pages'
export const dynamicParams = false
export function generateStaticParams() {
  return ['az', 'en'].flatMap((locale) => paths.map((p) => ({ locale, path: p ? p.split('/') : [] })))
}
function resolve({ locale: l, path: segments = [] }) {
  const path = segments.join('/')
  if (!paths.includes(path) || !['az', 'en'].includes(l)) notFound()
  const data = content(l),
    t = dual(l),
    i = pages.indexOf(path),
    url = '/' + l + (path ? '/' + path : '')
  const item = [...data.services, ...data.projects].find((s) => s.path === url)
  const title = item?.title || data.nav[i]
  const headline = t('Alüminium və fasad sistemləri', 'Aluminium and façade systems')
  return { data, t, i, item, title, headline, url, path, l }
}
export async function generateMetadata({ params }) {
  const { t, i, title, item, headline, url, path, l, data } = resolve(await params)
  const name =
    (i === 0 ? headline : title) +
    (path.startsWith('projects/') ? t(' · Layihələr', ' · Projects') : '') +
    ' | ÖZALUMINUM'
  const description = (
    item?.description ||
    [title, item?.location, headline, t('Bakı, Azərbaycan', 'Baku, Azerbaijan')]
      .filter(Boolean)
      .join(' · ')
  ).slice(0, 160)
  const photo = item?.photos[0] || data.hero,
    file = photo?.files.filter((f) => f.name.endsWith('webp')).at(-1)
  return {
    title: name,
    description,
    alternates: {
      canonical: base + url,
      languages: preview
        ? undefined
        : Object.fromEntries(
            ['az', 'en'].map((code) => [code, base + url.replace('/' + l, '/' + code)]),
          ),
    },
    robots: { index: !preview && item?.status !== 'needs-owner-input', follow: !preview },
    openGraph: {
      title: name,
      description,
      url: base + url,
      locale: l === 'az' ? 'az_AZ' : 'en_GB',
      type: 'website',
      images: !preview && file ? [{ url: base + '/visuals/' + file.name, alt: photo.alt }] : [],
    },
  }
}
export default async function Page({ params }) {
  const ctx = resolve(await params),
    { l, path, data: d, i, t } = ctx
  const links = pages.map((p, j) => ({ path: p, href: '/' + l + (p ? '/' + p : ''), title: d.nav[j] }))
  const items = d.services.map(({ label, path, group }) => ({ label, path, group }))
  return (
    <>
      <a className="skip" href="#main">
        {t('Məzmuna keç', 'Skip to content')}
      </a>
      <Header l={l} path={path} links={links} groups={d.groups} items={items} />
      <main id="main">
        {i === 0 && <Hero l={l} slides={d.slides} />}
        <Body {...ctx} links={links} />
        {i !== 0 && i !== 8 && <CTA l={l} id={path.startsWith('solutions/') ? ctx.item.id : null} />}
      </main>
      <Footer d={d} links={links} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Organization',
                name: 'ÖZALUMINUM',
                url: base,
                telephone: d.phones,
                email: d.email,
              },
              { '@type': 'WebSite', url: base, name: 'ÖZALUMINUM', inLanguage: l },
            ],
          }).replaceAll('<', '\\u003c'),
        }}
      />
    </>
  )
}

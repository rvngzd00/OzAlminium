import source from '../01_SOURCE_RESEARCH/original-content-inventory.json' with { type: 'json' }
import media from '../cms/media.json' with { type: 'json' }
import release from '../cms/release.json' with { type: 'json' }
import { services as english, context, addresses } from '../cms/english.js'
export const preview = process.env.SITE_MODE !== 'public'
export const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://ozaluminum.az'
export const pages = [
  '',
  'solutions',
  'projects',
  'interactive-lab',
  'interactive-lab/building-explorer',
  'interactive-lab/product-viewer',
  'interactive-lab/material-studio',
  'about',
  'contact',
]
export const paths = [
  ...pages,
  ...source.services.map((s) => 'solutions/' + s.id),
  ...source.projects.map((p) => 'projects/' + p.id),
]
export const names = (l) => {
  const t = dual(l)
  return [
    t('Ana səhifə', 'Home'),
    t('Həllər', 'Solutions'),
    t('Layihələr', 'Projects'),
    t('İnteraktiv lab', 'Interactive lab'),
    t('Binanı araşdırın', 'Building explorer'),
    t('Məhsul qalereyası', 'Product viewer'),
    t('Material studiyası', 'Material studio'),
    t('Haqqımızda', 'About us'),
    t('Əlaqə', 'Contact'),
  ]
}
export function content(l) {
  const t = dual(l),
    nav = names(l),
    az = l === 'az'
  const groups = [
    t('Fasad və üzlüklər', 'Building envelope'),
    t('Pəncərə və girişlər', 'Openings and access'),
    t('İnteryer və memarlıq detalları', 'Interior and architectural details'),
  ]
  const getPhoto = (r) => ({
    id: r.id,
    alt: r.altText[az ? 0 : 1],
    width: r.width,
    height: r.height,
    files: r.variants.map(({ name, width }) => ({ name, width })),
  })
  const safe = media.filter(
    (r) =>
      r.variants.length &&
      r.associationStatus !== 'quarantine' &&
      (preview || r.rightsStatus === 'cleared'),
  )
  const gallery = (id) => safe.filter((m) => m.entity === id).map(getPhoto)
  const services = source.services.map((s, i) => {
    const [en, copy, points] = english[i]
    const raw = s.features_az.filter((f) => !f.includes('A1'))
    const record = release.records[l + '/' + s.id]
    return {
      id: s.id,
      n: i + 1,
      title: record?.title || t(s.title_az, en),
      label:
        record?.label ||
        record?.title ||
        t(
          s.title_az.slice(0, 1).toLocaleUpperCase('az') + s.title_az.slice(1).toLocaleLowerCase('az'),
          en,
        ),
      group: groups[[0, 1, 2, 0, 0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 2, 1, 1, 2][i]],
      path: '/' + l + '/solutions/' + s.id,
      photos: gallery(s.id),
      description: record?.description || (preview ? t(s.description_az, copy) : null),
      features: record?.features || (preview ? t(raw, points?.split('|') || []) : []),
      status: record
        ? 'published'
        : s.description_az
          ? az
            ? 'draft'
            : 'translation-pending'
          : 'needs-owner-input',
    }
  })
  const projects = source.projects.map((p, i) => {
    const record = release.records[l + '/' + p.id]
    return {
      id: p.id,
      n: i + 1,
      title:
        record?.title ||
        (az
          ? p.name
          : { 4: 'GYM KIDS', 5: 'Limon Restaurant', 9: 'Khatai DOST Centre', 10: 'Ziraat Bank' }[i] ||
            p.name),
      path: '/' + l + '/projects/' + p.id,
      photos: gallery(p.id),
      // Source imagery appears to include visualisations. Do not imply built work.
      visual: [2, 3, 6, 7, 8].includes(i),
      location: record?.location || t(p.address_az, addresses[[0, 0, 0, 0, 1, 2, 3, 3, 3, 4, 5][i]]),
      description: record?.projectContext || (preview ? t(p.description_az, context[i]) : null),
      scope: record?.ozaluminumScope || null,
      serviceIds: p.services.map(
        (title) => services[source.services.findIndex((s) => s.title_az === title)].id,
      ),
    }
  })
  const photo = (id) => safe.find((r) => r.id === id)
  const slides = [
    preview ? null : release.hero,
    'other-20',
    'decorative-box-profiles-54',
    'sea-breeze-marina-village-71',
  ]
    .filter((id, i, ids) => photo(id) && ids.indexOf(id) === i)
    .map((id) => getPhoto(photo(id)))
  if (preview)
    slides.unshift({
      id: 'blue-hour',
      width: 1672,
      height: 941,
      alt: t(
        'Alüminium və şüşə fasadın konseptual təsviri',
        'Concept visual of a curved aluminium and glass façade',
      ),
      files: [320, 1100, 1672].map((width) => ({ width, name: 'blue-hour-' + width + '.webp' })),
    })
  const { phones, email, office_address: o, showroom_address: s } = source.contact
  return {
    l,
    nav,
    groups,
    services,
    projects,
    phones,
    email,
    locations:
      release.locations?.[l] ||
      [o, s].map((a, i) => ({
        label: i ? t('Şourum', 'Showroom') : t('Baş ofis', 'Main office'),
        address: t(a.source_text_az, a.value),
      })),
    partners: release.partners || source.partners,
    hero: slides[0],
    slides,
    showroom: gallery('gallery'),
    portrait: gallery('reviewer')[0],
    logos: [32, 7, 8, 9, 10, 11, 12, 29, 14, 31].map((n, i) => {
      const r = photo('partner-' + n)
      return { name: source.partners[i], src: r ? '/visuals/' + r.variants[0].name : null }
    }),
    preview,
    advantages:
      release.advantages?.[l] ||
      t(
        source.advantages.map((a) => a.title),
        [
          'Premium service',
          'On-time delivery',
          'Personal support',
          'Quality materials',
          'Affordable pricing',
        ],
      ),
    testimonials: preview
      ? source.testimonials.map((r, i) => ({
          id: i,
          name: r.name,
          roleCompany: r.role_company,
          rating: r.rating_stars,
          quote: r.review_az,
          locale: 'az',
          portrait: r.image_visible,
        }))
      : release.testimonials.filter((r) => r.locale === l && r.consent && r.approvedBy),
    statistics: release.statistics.filter((r) => r.locale === l && r.approvedBy && r.asOf),
    documents: release.documents.filter((r) => r.language === l && r.approvedBy && r.approvedAt),
    finishes: release.finishes.filter((r) => r.approvedBy && r.approvedAt),
    assembly: release.assembly?.approvedBy && release.assembly?.approvedAt ? release.assembly : null,
  }
}
import { dual } from './shared.js'

'use client'
import { useRef, useState } from 'react'
import { Action, Photo, Icon } from './ui'
import { brief, dual, number } from '../lib/shared'

function DetailLens({ photos, l }) {
  const t = dual(l),
    [index, select] = useState(0),
    [zoom, scale] = useState(1),
    [origin, aim] = useState([50, 50])
  const pointer = useRef()
  const view = photos[index]
  const reset = () => {
    scale(1)
    aim([50, 50])
  }
  const selectPhoto = (i) => {
    select(i)
    reset()
  }
  const pan = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    aim(
      [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100].map((n) =>
        Math.max(0, Math.min(n, 100)),
      ),
    )
  }
  return (
    <div className="lens">
      <div
        className="zoomWindow"
        data-zoomed={zoom > 1}
        onPointerDown={(e) => {
          pointer.current = [e.clientX, e.clientY]
          if (zoom > 1) pan(e)
        }}
        onPointerMove={(e) => {
          if (zoom > 1 && (e.pointerType === 'mouse' || e.buttons)) pan(e)
        }}
        onPointerUp={(e) => {
          if (!pointer.current) return
          const [x, y] = pointer.current
          if (zoom === 1 && Math.abs(x - e.clientX) > 50 && Math.abs(y - e.clientY) < 40)
            selectPhoto((index + (x > e.clientX ? 1 : -1) + photos.length) % photos.length)
          pointer.current = null
        }}
      >
        <div
          key={view.id}
          style={{ transform: 'scale(' + zoom + ')', transformOrigin: origin.join('% ') + '%' }}
        >
          <Photo image={view} sizes="(max-width: 700px) 100vw, 75vw" priority />
        </div>
      </div>
      <div className="between lensBar">
        <span className="mono">
          {number(index + 1)} / {number(photos.length)}
        </span>
        <div className="tools">
          {[-1, 1].map((n) => (
            <button
              key={n}
              aria-label={n === 1 ? t('Yaxınlaşdır', 'Zoom in') : t('Uzaqlaşdır', 'Zoom out')}
              disabled={zoom === (n === 1 ? 3 : 1)}
              onClick={() => scale(zoom + n * 0.5)}
            >
              <Icon name={n === 1 ? 'plus' : 'minus'} />
            </button>
          ))}
          <button aria-label={t('Sıfırla', 'Reset')} onClick={reset}>
            <Icon name="reset" />
          </button>
        </div>
      </div>
      <div className="angles">
        {photos.map((p, i) => (
          <button
            key={p.id}
            aria-label={t('Görünüş ', 'View ') + (i + 1)}
            aria-pressed={i === index}
            onClick={() => selectPhoto(i)}
          >
            <Photo image={p} sizes="100px" />
          </button>
        ))}
      </div>
    </div>
  )
}

export default function PhotoExplorer({
  mode,
  l,
  services,
  projects,
  showroom,
  links,
  open,
  index,
  set,
  canOpen,
  assembly,
}) {
  const t = dual(l),
    product = mode === 5
  const building = projects.find((p) => p.path.endsWith('xetai-dost-merkezi'))
  const parts = product
    ? [
        [1, [39, 36, 38, 43]],
        [10, [33, 37, 34, 35]],
        [6, [46, 42, 45, 40]],
        [11, []],
      ]
        .map(([n, ids]) => {
          const gallery = ids.map((id) => showroom.find((p) => p.id === 'gallery-' + id)).filter(Boolean)
          return { s: services[n], gallery: gallery.length ? gallery : services[n].photos }
        })
        .filter((p) => p.gallery.length)
    : [
        [
          0,
          46,
          19,
          '325,29 412,57 411,154 321,127 Z M435,166 436,74 497,97 502,184 Z M521,191 518,107 573,128 583,210',
        ],
        [1, 45, 82, '310,282 414,300 413,452 294,452 310,282 M442,305 513,318 525,452 445,452 442,305'],
        [3, 65, 56, '238,101 575,207 555,327 249,270 165,329 147,239 238,101'],
      ].map(([n, x, y, path]) => ({ s: services[n], x, y, path: 'M' + path + 'Z' }))
  if (!parts.length) return <Action href={links[8].href}>{links[8].title}</Action>
  const { s, gallery } = parts[index]
  const example = projects.find(
    (p) => !p.visual && p !== building && p.serviceIds.includes(s.id) && p.photo,
  )
  return (
    <section className="lab">
      <div className="wrap">
        <div className="sectionHead between">
          <div>
            <span className="eyebrow">{links[3].title}</span>
            <h2>
              {product
                ? t('Profil və sistemlər', 'Profiles and systems')
                : t('Fasadı araşdırın', 'Explore the façade')}
            </h2>
          </div>
          <Action href={links[6].href} plain>
            {links[6].title}
          </Action>
        </div>
        <div className="viewer">
          <div>
            {product && canOpen && (
              <div className="conceptSwitch productSwitch">
                <button onClick={open}>
                  <Icon name="cube" />
                  {assembly
                    ? t('3D görünüş', '3D view')
                    : t('3D profil · hissələrə ayır', '3D profile · explore the assembly')}
                </button>
              </div>
            )}
            {product ? (
              <DetailLens key={s.id} photos={gallery} l={l} />
            ) : (
              <>
                <div className="facadePhoto">
                  <Photo image={building.photo} sizes="(max-width: 900px) 100vw, 60vw" />
                  <svg
                    className="tracing"
                    viewBox="0 0 800 452"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {parts.map((p, i) => (
                      <path
                        key={p.s.id}
                        d={p.path}
                        data-active={index === i}
                        onPointerEnter={(e) => {
                          if (e.pointerType === 'mouse') set(i)
                        }}
                        onClick={() => set(i)}
                      />
                    ))}
                  </svg>
                  {parts.map((p, i) => (
                    <button
                      key={p.s.id}
                      className="mark"
                      aria-label={p.s.label}
                      aria-pressed={i === index}
                      style={{ left: p.x + '%', top: p.y + '%' }}
                      onPointerEnter={(e) => {
                        if (e.pointerType === 'mouse') set(i)
                      }}
                      onClick={() => set(i)}
                    >
                      <Icon name={i === index ? 'minus' : 'plus'} />
                    </button>
                  ))}
                </div>
                <div className="imageCaption">
                  <a href={building.path}>{building.title}</a>
                  <span>{t('Elementlərin mövqeyi şərtidir.', 'Positions are illustrative.')}</span>
                </div>
              </>
            )}
            {!product && canOpen && (
              <div className="conceptSwitch">
                <button onClick={open}>
                  <Icon name="cube" />
                  {t('Konseptual 3D görünüş', 'Conceptual 3D view')}
                </button>
              </div>
            )}
          </div>
          <div id="components">
            {parts.map((p, i) => (
              <button key={p.s.id} className="row" aria-pressed={i === index} onClick={() => set(i)}>
                {p.s.label}
                <Icon name={i === index ? 'minus' : 'plus'} />
              </button>
            ))}
            <div key={s.id} className="explanation" aria-live="polite">
              {!product && <Photo image={s.photos[0]} sizes="350px" />}
              <p>{s.description || s.label}</p>
              {!product && example && (
                <a href={example.path} className="example">
                  <Photo image={example.photo} sizes="100px" />
                  <span>{example.title}</span>
                  <Icon name="up" size={18} />
                </a>
              )}
              <div className="actions">
                <Action href={s.path}>{t('Həllə bax', 'View solution')}</Action>
                <Action plain href={brief(l, s.id)}>
                  {t('Layihə sorğusu', 'Project inquiry')}
                </Action>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

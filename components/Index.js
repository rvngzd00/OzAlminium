'use client'
import { useState, useRef } from 'react'
import { Photo, Icon } from './ui'
import { dual, number } from '../lib/shared'
export function Index({ l, records, groups, projects = false, compact = false }) {
  const t = dual(l),
    [query, search] = useState(''),
    [group, filter] = useState(''),
    [index, select] = useState(0)
  const matches = records.filter(
    (r) =>
      (!group || (projects ? r.serviceIds.includes(group) : r.group === group)) &&
      [r.title, r.group, r.location]
        .join(' ')
        .toLocaleLowerCase(l)
        .includes(query.trim().toLocaleLowerCase(l)),
  )
  const active = matches[index] || matches[0]
  const clear = () => {
    filter('')
    search('')
    select(0)
  }
  return (
    <div className="index">
      {!compact && (
        <div className="filters">
          <label>
            <Icon name="search" />
            <input
              type="search"
              aria-label={t('Axtarış', 'Search')}
              placeholder={
                projects ? t('Layihə axtarın', 'Find a project') : t('Həll axtarın', 'Find a solution')
              }
              value={query}
              onChange={(e) => {
                select(0)
                search(e.target.value)
              }}
            />
          </label>
          <select
            aria-label={t('Filtr', 'Filter')}
            value={group}
            onChange={(e) => {
              select(0)
              filter(e.target.value)
            }}
          >
            <option value="">
              {projects
                ? t('Bütün xidmətlər', 'All services')
                : t('Bütün kateqoriyalar', 'All categories')}
            </option>
            {groups.map((g) => (
              <option key={g.id || g} value={g.id || g}>
                {g.label || g}
              </option>
            ))}
          </select>
          {(query || group) && (
            <button onClick={clear}>
              {t('Təmizlə', 'Clear')} <Icon name="close" size={16} />
            </button>
          )}
          <span role="status" className="mono">
            {matches.length} / {records.length}
          </span>
        </div>
      )}
      {!matches.length ? (
        <p>{t('Nəticə tapılmadı.', 'No results found.')}</p>
      ) : projects ? (
        <div className="portfolio">
          {matches.map((p) => (
            <a key={p.id} href={p.path}>
              <div className="photo">
                <Photo image={p.photos[0]} sizes="(max-width:700px) 100vw, 88vw" />
                {p.visual && <span className="visualTag">{t('Layihə vizualı', 'Project visual')}</span>}
              </div>
              <div className="between">
                <h3>{p.title}</h3>
              </div>
              <p>{p.location}</p>
            </a>
          ))}
        </div>
      ) : (
        <div className="catalog">
          <figure>
            {active.photos[0] ? (
              <Photo key={active.id} image={active.photos[0]} />
            ) : (
              <div className="emptyPhoto">{active.label}</div>
            )}
            <figcaption className="mono">{active.group}</figcaption>
          </figure>
          <div>
            {matches.map((s, i) => (
              <a
                key={s.id}
                href={s.path}
                className={'row ' + (s === active ? 'active' : '')}
                onFocus={() => select(i)}
                onMouseEnter={() => select(i)}
              >
                <span>
                  {s.label}
                  {!compact && <small>{s.group}</small>}
                </span>
                <Icon name="plus" size={22} />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
export function Gallery({ photos, l, visual }) {
  const [index, set] = useState(0),
    dialog = useRef(),
    start = useRef(),
    t = dual(l)
  if (!photos.length) return null
  const move = (n) => set((i) => (i + n + photos.length) % photos.length)
  return (
    <figure
      className="gallery"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') move(1)
        if (e.key === 'ArrowLeft') move(-1)
      }}
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - start.current
        if (Math.abs(delta) > 56) move(delta > 0 ? -1 : 1)
      }}
    >
      <Photo key={index} image={photos[index]} priority sizes="95vw" />
      {photos.length > 1 && (
        <div className="filmstrip">
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              aria-pressed={i === index}
              aria-label={photo.alt}
              onClick={() => set(i)}
            >
              <Photo image={photo} sizes="86px" />
            </button>
          ))}
        </div>
      )}
      <button
        className="enlarge"
        aria-label={t('Tam ekran', 'Full screen')}
        onClick={() => dialog.current.showModal()}
      >
        <Icon name="full" />
      </button>
      <dialog ref={dialog} aria-label={photos[index].alt}>
        <button aria-label={t('Bağla', 'Close')} onClick={() => dialog.current.close()}>
          <Icon name="close" />
        </button>
        <Photo image={photos[index]} sizes="100vw" />
        {photos.length > 1 && (
          <div className="fullscreenNav">
            {[-1, 1].map((n) => (
              <button
                key={n}
                className="circle"
                aria-label={n === 1 ? t('Növbəti', 'Next') : t('Əvvəlki', 'Previous')}
                onClick={() => move(n)}
              >
                <Icon name={n === 1 ? 'arrow' : 'back'} />
              </button>
            ))}
          </div>
        )}
      </dialog>
      <figcaption className="between">
        <span aria-live="polite">
          {visual && t('Layihə vizualı · ', 'Project visual · ')}
          {number(index + 1)} / {number(photos.length)}　{photos[index].alt}
        </span>
        {photos.length > 1 && (
          <div>
            {[-1, 1].map((n) => (
              <button
                className="circle"
                key={n}
                aria-label={n === 1 ? t('Növbəti', 'Next') : t('Əvvəlki', 'Previous')}
                onClick={() => move(n)}
              >
                <Icon name={n === 1 ? 'arrow' : 'back'} />
              </button>
            ))}
          </div>
        )}
      </figcaption>
    </figure>
  )
}

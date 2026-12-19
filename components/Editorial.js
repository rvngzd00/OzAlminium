'use client'
import { useEffect, useState } from 'react'
import { Action, Photo, Icon } from './ui'
import { dual, number } from '../lib/shared'

export function Reveal() {
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
            observer.unobserve(entry.target)
          }
      },
      { rootMargin: '0px 0px 30px' },
    )
    const elements = document.querySelectorAll(
      '.sectionHead,.experience,.portfolio a,.detail,.lead+.wrap .gallery,.viewer,.studio,.labLinks>a,.contact,.quotes,.related,.places,.cta',
    )
    function setup() {
      observer.disconnect()
      elements.forEach((el) => {
        el.classList.remove('reveal', 'revealed')
        if (!media.matches && el.getBoundingClientRect().top > innerHeight) {
          el.classList.add('reveal')
          observer.observe(el)
        }
      })
    }
    setup()
    media.addEventListener('change', setup)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', setup)
    }
  }, [])
  return null
}

export function Partners({ logos, l }) {
  const t = dual(l),
    [paused, pause] = useState(false)
  return (
    <section className="partners">
      <div className="wrap between">
        <div>
          <h2>{t('Tərəfdaşlarımız', 'Our partners')}</h2>
          <p>
            {t(
              'Fasad, profil və şüşə sistemləri üzrə əməkdaşlıq etdiyimiz brendlər.',
              'The brands we work with on façades, profiles and glazing systems.',
            )}
          </p>
        </div>
        <button
          onClick={() => pause(!paused)}
          aria-label={paused ? t('Davam et', 'Play partner logos') : t('Fasilə', 'Pause partner logos')}
        >
          <Icon name={paused ? 'play' : 'pause'} size={18} />
        </button>
      </div>
      <div
        className="track"
        tabIndex={0}
        role="group"
        aria-label={t('Tərəfdaşlarımız', 'Our partners')}
        data-paused={paused}
      >
        {[0, 1].map((n) => (
          <div key={n} aria-hidden={!!n}>
            {logos.map(({ name, src }) => (
              <span key={name}>{src ? <img loading="lazy" src={src} alt={name} /> : name}</span>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

export function Testimonials({ records, portrait, l }) {
  const t = dual(l),
    [index, set] = useState(0)
  if (!records.length) return null
  const move = (n) => set((i) => (i + records.length + n) % records.length)
  return (
    <section
      className="quotes wrap section"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') move(1)
        if (e.key === 'ArrowLeft') move(-1)
      }}
    >
      <div>
        <h2>{t('Müştəri rəyləri', 'Client reviews')}</h2>
        <Action href={'/' + l + '/contact?form=review#form'} plain>
          {t('Rəy yazın', 'Leave a review')}
        </Action>
      </div>
      <div className="reviewText" aria-live="polite">
        {records.map((r, i) => (
          <figure key={r.id} hidden={i !== index} lang={r.locale}>
            <div className="stars" role="img" aria-label={r.rating + ' / 5'}>
              {Array.from({ length: r.rating }, (_, j) => (
                <svg
                  key={j}
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 1 15.2 8.3 23 9.3 17.3 14.7 18.8 22 12 18.3 5.2 22 6.7 14.7 1 9.3 8.8 8.3Z" />
                </svg>
              ))}
            </div>
            <blockquote>{r.quote}</blockquote>
            <figcaption>
              {r.portrait && <Photo image={portrait} sizes="60px" />}
              <span>
                <strong>{r.name}</strong>
                {r.roleCompany}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      {records.length > 1 && (
        <div className="reviewNav">
          <span className="mono">
            {number(index + 1)} / {number(records.length)}
          </span>
          {[-1, 1].map((n) => (
            <button
              key={n}
              className="circle"
              aria-label={
                n === 1 ? t('Növbəti rəy', 'Next review') : t('Əvvəlki rəy', 'Previous review')
              }
              onClick={() => move(n)}
            >
              <Icon name={n === 1 ? 'arrow' : 'back'} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

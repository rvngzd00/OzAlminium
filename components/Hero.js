'use client'
import { useEffect, useRef, useState } from 'react'
import { Icon, Photo, Action } from './ui'
import { dual, number } from '../lib/shared'

const interval = 6400
export default function Hero({ l, slides }) {
  const t = dual(l),
    [index, set] = useState(0),
    [paused, pause] = useState(false),
    [visible, show] = useState(false),
    [focused, focus] = useState(false),
    [holding, hold] = useState(false),
    root = useRef(),
    start = useRef()
  const count = slides.length
  const current = slides[index]
  const copy = {
    'other-20': [
      t('İşığa açılan', 'Open to light.'),
      t('məkanlar.', 'Framed by glass.'),
      t(
        'Alüminium pəncərə və qapılar, sürgülü sistemlər və şüşə arakəsmələr.',
        'Explore aluminium windows, doors, sliding systems and glazed partitions.',
      ),
      t('Sistemləri araşdır', 'Explore systems'),
      'solutions/aluminum-windows-and-doors',
    ],
    'sea-breeze-marina-village-71': [
      t('Dəniz kənarında', 'By the water.'),
      t('memarlıq.', 'Marina Village.'),
      t(
        'Sea Breeze Marina Village layihəsinin fasadlarını və memarlıq detallarını kəşf edin.',
        'Explore the façades and architectural details of Sea Breeze Marina Village.',
      ),
      t('Layihəni kəşf et', 'Explore project'),
      'projects/sea-breeze-marina-village',
    ],
  }[current.id] || [
    t('Memarlıqda dəqiqlik.', 'Precision in form.'),
    t('Detallarda güc.', 'Strength in detail.'),
    t(
      'Müasir memarlıq üçün alüminium fasad, pəncərə və qapı sistemləri.',
      'Aluminium façades, windows and door systems for contemporary architecture.',
    ),
    t('Həlləri kəşf et', 'Explore solutions'),
    'solutions',
  ]
  const running = visible && !paused && !focused && !holding && count > 1
  const move = (step) => set((i) => (i + step + count) % count)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const preference = () => pause(media.matches)
    let onScreen = false
    const update = () => show(!document.hidden && onScreen)
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      update()
    })
    observer.observe(root.current)
    preference()
    media.addEventListener('change', preference)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', preference)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => set((i) => (i + 1) % count), interval)
    return () => clearTimeout(timer)
  }, [running, index, count])
  return (
    <section
      ref={root}
      className="hero"
      aria-label={t('Memarlıq sistemləri', 'Architectural systems')}
      aria-roledescription={t('Slayder', 'Carousel')}
      onFocus={(e) => focus(e.target.matches(':focus-visible') && !e.target.closest('.toggle'))}
      onBlur={() => focus(false)}
      onKeyDown={(e) => {
        if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
          e.preventDefault()
          move(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}
      onTouchStart={(e) => {
        start.current = e.touches[0]
        hold(true)
      }}
      onTouchCancel={() => hold(false)}
      onTouchEnd={(e) => {
        hold(false)
        const a = start.current,
          b = e.changedTouches[0]
        if (a && Math.abs(a.clientX - b.clientX) > Math.max(45, Math.abs(a.clientY - b.clientY)))
          move(a.clientX > b.clientX ? 1 : -1)
      }}
    >
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          data-photo={slide.id}
          className={'vista ' + (i === index ? 'active' : '')}
          aria-hidden={i !== index}
        >
          <Photo image={slide} priority={i === 0} sizes="(max-width: 700px) 1100px, 100vw" />
        </div>
      ))}
      <div className="wrap heroInner">
        <div className="intro" aria-live={running ? 'off' : 'polite'}>
          <span className="eyebrow">{t('9 illik təcrübə', '9 years of experience')}</span>
          <h1 key={index}>
            {copy[0]}
            <em>{copy[1]}</em>
          </h1>
          <p key={current.id}>{copy[2]}</p>
          <div className="actions" onMouseEnter={() => hold(true)} onMouseLeave={() => hold(false)}>
            <Action href={'/' + l + '/' + copy[4]} icon="arrow">
              {copy[3]}
            </Action>
            <Action href={'/' + l + '/projects'} plain icon={false}>
              {current.id === 'sea-breeze-marina-village-71'
                ? t('Bütün layihələr', 'All projects')
                : t('Layihələrə bax', 'View projects')}
            </Action>
          </div>
        </div>
        {count > 1 && (
          <div className="controls between">
            <div className="stepper">
              {[-1, 1].map((n) => (
                <button
                  key={n}
                  className="circle"
                  aria-label={n === 1 ? t('Növbəti', 'Next') : t('Əvvəlki', 'Previous')}
                  onClick={() => move(n)}
                >
                  <Icon name={n === 1 ? 'arrow' : 'back'} size={23} />
                </button>
              ))}
              <span>{number(index + 1)}</span>
              <div className="progress" style={{ '--duration': interval + 'ms' }}>
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    aria-label={s.alt}
                    aria-current={index === i}
                    onClick={() => set(i)}
                  >
                    <i className={index > i ? 'filled' : ''}>
                      {index === i && <b key={String(running)} className={running ? 'playing' : ''} />}
                    </i>
                  </button>
                ))}
              </div>
              {number(count)}
              <button
                className="toggle"
                aria-label={paused ? t('Davam et', 'Play') : t('Fasilə', 'Pause')}
                onClick={() => {
                  focus(false)
                  pause(!paused)
                }}
              >
                <Icon size={18} name={paused ? 'play' : 'pause'} />
              </button>
            </div>
            <div className="previews" onMouseEnter={() => hold(true)} onMouseLeave={() => hold(false)}>
              {slides.map((s, i) => (
                <button key={s.id} aria-current={i === index} aria-label={s.alt} onClick={() => set(i)}>
                  <Photo image={s} sizes="115px" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

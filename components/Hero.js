'use client'
import { useEffect, useRef, useState } from 'react'
import { Icon, Photo, Action } from './ui'
import { dual, number } from '../lib/shared'

const interval = 7200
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
  function chapter(id) {
    switch (id) {
      case 'other-20':
        return [
          t('İşığa açılan', 'Rooms of'),
          t('məkanlar', 'light'),
          t(
            'Şəhərə yeni baxış üçün geniş şüşə səthlər, sürgülü sistemlər və alüminium çərçivələr.',
            'Expansive glazing, sliding systems and aluminium frames open rooms to the city.',
          ),
          t('Sistemlərə bax', 'View systems'),
          'solutions/aluminum-windows-and-doors',
          t('Pəncərə və qapılar', 'Windows & doors'),
        ]
      case 'decorative-box-profiles-54':
        return [
          t('Profilin', 'Inside the'),
          t('daxilində', 'profile'),
          t(
            'Alüminium profilləri müxtəlif bucaqlardan araşdırın və kəsiklərə yaxından baxın.',
            'Turn a profile in your hands. Examine its cross-section and compare surface finishes.',
          ),
          t('3D görünüş', 'Explore in 3D'),
          'interactive-lab/product-viewer#model',
          t('Alüminium profillər', 'Aluminium profiles'),
        ]
      case 'sea-breeze-marina-village-71':
        return [
          t('Sahil', 'Coastal'),
          t('memarlığı', 'architecture'),
          t(
            'Sea Breeze Marina Village layihəsinin fasadlarına və memarlıq detallarına yaxından baxın.',
            'Look closer at the façades and architectural details of Sea Breeze Marina Village.',
          ),
          t('Layihəyə bax', 'View project'),
          'projects/sea-breeze-marina-village',
          t('Layihələr', 'Projects'),
        ]
      default:
        return [
          t('Alüminium', 'Aluminium'),
          t('memarlığı', 'architecture'),
          t(
            'Müasir binalar üçün alüminium fasad, pəncərə və qapı sistemləri.',
            'Façades, windows and doors in aluminium and glass for contemporary buildings.',
          ),
          t('Həlləri kəşf et', 'Explore solutions'),
          'solutions',
          t('Fasad sistemləri', 'Façade systems'),
        ]
    }
  }
  const copy = chapter(current.id)
  const [loaded, preload] = useState([0])
  const clock = useRef({ index: 0, left: interval })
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
    const timer = setTimeout(
      () => preload((previous) => [...new Set([...previous, index, (index + 1) % count])]),
      400,
    )
    return () => clearTimeout(timer)
  }, [index, count])
  useEffect(() => {
    if (clock.current.index !== index) clock.current = { index, left: interval }
    if (!running) return
    const began = performance.now(),
      tick = clock.current
    const timer = setTimeout(() => set((i) => (i + 1) % count), tick.left)
    return () => {
      clearTimeout(timer)
      tick.left = Math.max(0, tick.left - (performance.now() - began))
    }
  }, [running, index, count])
  const hover = {
    onPointerEnter: (e) => {
      if (e.pointerType === 'mouse') hold(true)
    },
    onPointerLeave: () => hold(false),
  }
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
      <link
        rel="preload"
        as="image"
        fetchPriority="high"
        imageSrcSet={slides[0].files
          .filter((f) =>
            f.name.endsWith(slides[0].files.some((x) => x.name.endsWith('avif')) ? 'avif' : 'webp'),
          )
          .map((f) => '/visuals/' + f.name + ' ' + f.width + 'w')
          .join(', ')}
        imageSizes="(max-width: 900px) 1100px, 100vw"
      />
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          className={'vista ' + (i === index ? 'active' : '')}
          data-photo={slide.id}
          aria-hidden={i !== index}
        >
          {(i === index || loaded.includes(i)) && (
            <Photo image={slide} priority={i === 0} eager sizes="(max-width: 900px) 1100px, 100vw" />
          )}
        </div>
      ))}
      <div className="wrap heroInner">
        <div className="intro" aria-live={running ? 'off' : 'polite'}>
          <span className="eyebrow">{t('Bakı, Azərbaycan', 'Baku, Azerbaijan')}</span>
          <h1 key={index}>
            <span>{copy[0]}</span>{' '}
            <span>
              {copy[1]}
              <b>.</b>
            </span>
          </h1>
          <p key={current.id}>{copy[2]}</p>
          <div className="actions" {...hover}>
            <Action
              href={'/' + l + '/' + copy[4]}
              icon={current.id === 'decorative-box-profiles-54' ? 'cube' : 'up'}
            >
              {copy[3]}
            </Action>
          </div>
        </div>
        {count > 1 && (
          <div className="controls between" {...hover}>
            <div className="previews progress" style={{ '--duration': interval + 'ms' }}>
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  aria-label={chapter(slide.id)[5]}
                  aria-current={index === i}
                  onClick={() => set(i)}
                >
                  <i>
                    {i === index && <b style={{ animationPlayState: running ? 'running' : 'paused' }} />}
                  </i>
                  <Photo image={slide} sizes="76px" />
                  <span>{chapter(slide.id)[5]}</span>
                </button>
              ))}
            </div>
            <div className="stepper">
              <span>{number(index + 1)}</span>
              <small>/　{number(count)}</small>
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
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

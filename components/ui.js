import { dual, brief } from '../lib/shared'
export function Icon({ name = 'arrow', size = 20 }) {
  const d = {
    phone: 'M6 3H4Q2 3 3 8a19 19 0 0 0 13 13q5 1 5-1v-4l-5-2-2 2a16 16 0 0 1-6-6l2-2-2-5z',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    pause: 'M8 5v14M16 5v14',
    play: 'M6 4v16l13-8z',
    full: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    send: 'M3 10 21 3l-7 18-3-8-8-3Zm8 3L21 3',
    arrow: 'M3 12h17m-7-7 7 7-7 7',
    back: 'M21 12H4m7-7-7 7 7 7',
    up: 'M5 19 19 5M6 5h13v13',
    down: 'm6 9 6 6 6-6',
    plus: 'M4 12h16M12 4v16',
    close: 'm5 5 14 14M5 19 19 5',
    menu: 'M2 7h20M2 16h20',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
    search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
    cube: 'm12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
    reset: 'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
    minus: 'M4 12h16',
  }[name]
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}
export function Logo({ l }) {
  return (
    <a className="brand" href={'/' + l}>
      <svg viewBox="0 0 48 48" width="46" height="46" fill="currentColor" aria-hidden="true">
        <path d="M2 13 23 2v42l-6-3V12l-9 5v19l-6-3z" />
        <path d="m27 2 19 11v20L27 44V16l6 3v15l7-4V17l-13-7z" />
        <path fill="#B86D4D" d="M11 20l4-2v22l-4-2z" />
      </svg>
      ÖZALUMINUM
    </a>
  )
}
export function Photo({
  image,
  priority = false,
  eager = false,
  sizes = '(max-width: 700px) 100vw, 60vw',
}) {
  if (!image) return null
  const src = (format) =>
    image.files
      .filter((f) => f.name.endsWith(format))
      .map((f) => '/visuals/' + f.name + ' ' + f.width + 'w')
      .join(', ')
  return (
    <picture>
      {src('avif') && <source type="image/avif" srcSet={src('avif')} sizes={sizes} />}
      <img
        width={image.width}
        height={image.height}
        alt={image.alt}
        src={'/visuals/' + image.files.find((f) => f.name.endsWith('webp')).name}
        srcSet={src('webp')}
        sizes={sizes}
        loading={priority || eager ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  )
}
export function Action({ href, children, plain = false, icon }) {
  return (
    <a className={plain ? 'textlink' : 'button'} href={href}>
      {children}
      {icon && <Icon name={icon} />}
    </a>
  )
}
export function CTA({ l, id }) {
  const t = dual(l)
  return (
    <section className="cta">
      <div className="wrap between">
        <h2>{t('Layihənizi müzakirə edək', 'Let’s discuss your project')}</h2>
        <Action href={brief(l, id)}>{t('Layihə sorğusu', 'Project inquiry')}</Action>
      </div>
    </section>
  )
}

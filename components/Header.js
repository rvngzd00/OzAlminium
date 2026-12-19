'use client'
import { useState, useRef, useEffect } from 'react'
import { Logo, Icon, Action } from './ui'
import { dual } from '../lib/shared'
export default function Header({ l, path, links, groups, items }) {
  const t = dual(l),
    [open, set] = useState(''),
    drawer = useRef(),
    [scrolled, setScrolled] = useState(false),
    header = useRef(),
    trigger = useRef()
  const flip = (event, name) => {
    trigger.current = event.currentTarget
    set(open === name ? '' : name)
  }
  useEffect(() => {
    const check = () => setScrolled(scrollY > 40)
    check()
    window.addEventListener('scroll', check, { passive: true })
    function close(e) {
      if (!header.current.contains(e.target)) set('')
    }
    function key(e) {
      if (e.key === 'Escape' && open) {
        set('')
        trigger.current?.focus()
      }
    }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    return () => {
      window.removeEventListener('scroll', check)
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
    }
  }, [open])
  const other = l === 'az' ? 'en' : 'az'
  const link = (i) => (
    <a
      key={i}
      href={links[i].href}
      aria-current={path.split('/')[0] === links[i].path ? 'page' : undefined}
    >
      {links[i].title}
    </a>
  )
  const list = (
    <div className="families">
      {groups.map((g) => (
        <div key={g}>
          <strong>{g}</strong>
          {items
            .filter((s) => s.group === g)
            .map((s) => (
              <a href={s.path} key={s.path}>
                {s.label}
              </a>
            ))}
        </div>
      ))}
    </div>
  )
  const locale = (
    <a href={'/' + other + (path ? '/' + path : '')} lang={other}>
      {t('English', 'Azərbaycanca')}
    </a>
  )
  return (
    <header ref={header} className={!path && !scrolled && !open ? 'overHero' : ''}>
      <div className="wrap between top">
        <Logo l={l} />
        <nav className="desktop" aria-label={t('Əsas menyu', 'Main menu')}>
          {link(7)}
          <div className="navgroup">
            {link(1)}
            <button
              aria-label={t('Bütün həllər', 'All solutions')}
              aria-expanded={open === 'services'}
              onClick={(e) => flip(e, 'services')}
            >
              <Icon name="down" size={15} />
            </button>
            {open === 'services' && (
              <div className="mega">
                <div className="wrap">{list}</div>
              </div>
            )}
          </div>
          {[2, 3].map(link)}
        </nav>
        <div className="utility">
          <div className="language">
            <button onClick={(e) => flip(e, 'language')} aria-expanded={open === 'language'}>
              <Icon name="globe" size={18} />
              {l.toUpperCase()}
              <Icon name="down" size={14} />
            </button>
            {open === 'language' && <div>{locale}</div>}
          </div>
          <Action href={'/' + l + '/contact'} icon="phone">
            {t('Əlaqə saxla', 'Get in touch')}
          </Action>
          <button
            className="mobile"
            aria-label={t('Menyu', 'Menu')}
            onClick={() => drawer.current.showModal()}
          >
            <Icon name="menu" size={26} />
          </button>
        </div>
        <dialog ref={drawer} aria-label={t('Menyu', 'Menu')}>
          <button aria-label={t('Bağla', 'Close')} onClick={() => drawer.current.close()}>
            <Icon name="close" />
          </button>
          <nav>
            {[0, 1, 2, 3, 7, 8].map(link)}
            {locale}
          </nav>
          {list}
        </dialog>
      </div>
      <noscript>
        <nav className="simple">
          {[1, 2, 3, 7, 8].map(link)}
          {locale}
        </nav>
      </noscript>
    </header>
  )
}

'use client'
import { useEffect, useRef, useState } from 'react'
import { brief, dual, number, types } from '../lib/shared'
import { zones, profile } from '../lib/hotspots'
import PhotoExplorer from './PhotoExplorer'
import { Photo, Action, Icon } from './ui'
function Viewer(props) {
  const { l, mode, links, services, assembly } = props
  const product = mode === 5,
    t = dual(l),
    kind = product ? 'profile' : 'building'
  const model = product ? assembly : null
  const parts = model ? model.parts : product ? profile : zones
  const [sel, choose] = useState(0),
    [state, set] = useState('idle'),
    [amount, expand] = useState(0),
    [photoSelection, selectPhoto] = useState(0),
    el = useRef(),
    api = useRef()
  const list = parts.map((p) => services.find((s) => s.id === p.serviceId)),
    s = list[sel]
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => set(motion.matches ? 'reduced' : 'idle')
    sync()
    motion.addEventListener('change', sync)
    return () => motion.removeEventListener('change', sync)
  }, [])
  const active = state === 'ready' || state === 'loading'
  useEffect(() => {
    if (!active) return
    const stage = el.current
    stage.focus({ preventScroll: true })
    stage.scrollIntoView({ block: 'center', behavior: 'instant' })
    const controller = new AbortController(),
      fail = () => {
        if (!controller.signal.aborted) set('fallback')
      }
    const file = model?.file || '/' + kind + (!product && innerWidth < 700 ? '-mobile' : '') + '.glb'
    import('./scene')
      .then((module) => module.mount(el.current, file, parts, choose, fail, controller.signal))
      .then((view) => {
        if (view && !controller.signal.aborted) {
          api.current = view
          set('ready')
        }
      })
      .catch(fail)
    return () => {
      controller.abort()
      api.current = null
    }
  }, [active, model, parts, kind, product])
  useEffect(() => {
    api.current?.select(sel)
    api.current?.explode(amount)
  }, [sel, state, amount])
  if (!active)
    return (
      <>
        {state === 'fallback' && (
          <div role="status" className="wrap fallback">
            {t('Foto görünüş. Sistemi siyahıdan seçin.', 'Static view. Select a system from the list.')}
          </div>
        )}
        <PhotoExplorer
          {...props}
          index={photoSelection}
          set={selectPhoto}
          canOpen={state === 'idle'}
          open={() => {
            choose(0)
            expand(0)
            set('loading')
          }}
        />
      </>
    )
  const ready = state === 'ready'
  const label = (i) => parts[i].label?.[l] || list[i].label
  const note = model
    ? model.source
    : t(
        'İllüstrativ model. Mühəndislik spesifikasiyası üçün nəzərdə tutulmayıb.',
        'Illustrative model — not for engineering specification.',
      )
  const positions = [
    [25, 46],
    [42, 76],
    [58, 52],
    [51, 18],
    [79, 57],
  ]
  return (
    <section className="lab">
      <div className="wrap">
        <div className="sectionHead between">
          <div>
            <span className="eyebrow">{links[3].title}</span>
            <h2>
              {product
                ? model
                  ? t('Profilin görünüşü', 'Profile views')
                  : t('Konseptual profil', 'Conceptual profile')
                : t('Konseptual bina', 'Conceptual building')}
            </h2>
          </div>
          <Action plain href="#components">
            {t('Siyahıya keç', 'View as list')}
          </Action>
        </div>
        <div className="viewer">
          <div>
            <div className="stage" ref={el} tabIndex={-1} role="group" aria-label={links[mode].title}>
              {!ready && <Photo image={s.photos[0]} />}
              {!product &&
                parts.map((p, i) => (
                  <button
                    key={p.node + active}
                    aria-label={number(i + 1) + ' ' + label(i)}
                    aria-pressed={i === sel}
                    className="mark"
                    style={{ left: positions[i][0] + '%', top: positions[i][1] + '%' }}
                    onClick={() => choose(i)}
                  >
                    {number(i + 1)}
                  </button>
                ))}
            </div>
            <div className="tools" role="status">
              {ready ? (
                <>
                  {[
                    ['left', 'back', t('Sola döndər', 'Rotate left')],
                    ['right', 'arrow', t('Sağa döndər', 'Rotate right')],
                    ['out', 'minus', t('Uzaqlaşdır', 'Zoom out')],
                    ['in', 'plus', t('Yaxınlaşdır', 'Zoom in')],
                    ['front', null, t('Ön', 'Front')],
                    ['side', null, t('Yan', 'Side')],
                    ['reset', 'reset', t('Sıfırla', 'Reset')],
                  ].map(([key, icon, name]) => (
                    <button
                      key={key}
                      aria-label={name}
                      title={name}
                      onClick={() => {
                        api.current.move(key)
                        if (key === 'reset') {
                          expand(0)
                          choose(0)
                        }
                      }}
                    >
                      {icon ? <Icon name={icon} /> : name}
                    </button>
                  ))}
                </>
              ) : (
                t('Yüklənir…', 'Loading…')
              )}
              <button onClick={() => set('idle')}>{t('Fotolar', 'Photos')}</button>
            </div>
            {model && ready && (
              <div className="assembly">
                <button onClick={() => expand(amount ? 0 : 1)}>
                  {amount ? t('Birləşdir', 'Assemble') : t('Hissələrə ayır', 'Explode')}
                </button>
                <label>
                  {t('Yığım mərhələsi', 'Assembly step')}
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step=".01"
                    value={amount}
                    onChange={(e) => expand(+e.target.value)}
                  />
                </label>
              </div>
            )}
            <p>{note}</p>
          </div>
          <div id="components" tabIndex="-1">
            <noscript>
              {list.map((a) => (
                <a key={a.id} href={a.path} className="row">
                  {a.label}
                </a>
              ))}
            </noscript>
            {parts.map((p, i) => (
              <button key={p.node} className="row" aria-pressed={sel === i} onClick={() => choose(i)}>
                {label(i)}
                <Icon name="arrow" />
              </button>
            ))}
            <div aria-live="polite">
              <p>
                {parts[sel].description?.[l] ||
                  s.description ||
                  t('Ətraflı məlumat üçün bizimlə əlaqə saxlayın.', 'Contact us for more information.')}
              </p>
              <div className="actions">
                <Action href={s.path}>{t('Həllə bax', 'View solution')}</Action>
                <Action plain href={brief(l, s.id)}>
                  {t('Sorğuya əlavə et', 'Add to inquiry')}
                </Action>
              </div>
            </div>
            {product && !model && (
              <p>
                {t(
                  'Yığım sxemi texniki təsdiq gözləyir.',
                  'Exploded view awaits a verified assembly sequence.',
                )}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
function Studio({ services, l, finishes }) {
  const t = dual(l),
    materials = services.filter((r) => r.group === services[0].group && r.photos.length),
    [id, set] = useState(materials.find((s) => s.id === 'acp-works')?.id || materials[0]?.id),
    [type, project] = useState(0),
    [choice, finish] = useState('')
  const s = services.find((r) => r.id === id),
    options = finishes.filter((f) => f.serviceId === id && f.types.includes(type)),
    picked = options.find((f) => f.id === choice)
  if (!s)
    return (
      <div className="wrap bottom">
        <Action href={brief(l)}>{t('Layihə sorğusu', 'Project inquiry')}</Action>
      </div>
    )
  const url = brief(l, id).replace(
    '#form',
    '&type=' + type + (picked ? '&finish=' + encodeURIComponent(choice) : '') + '#form',
  )
  return (
    <div className="wrap bottom studio">
      <div>
        <div className="surface" key={id + choice}>
          <Photo image={picked?.photo || s.photos[0]} priority />
        </div>
        <p>
          {t('Vizual nümunə', 'Visual reference')} · {s.label}
        </p>
      </div>
      <div className="fields">
        <span className="eyebrow">{t('Fasad nümunələri', 'Façade surfaces')}</span>
        <div className="samples">
          {materials.map((m) => (
            <button
              key={m.id}
              aria-label={m.label}
              title={m.label}
              aria-pressed={m.id === id}
              onClick={() => {
                set(m.id)
                finish('')
              }}
            >
              <Photo image={m.photos[0]} sizes="105px" />
            </button>
          ))}
        </div>
        <label>
          {t('Layihə növü', 'Project type')}
          <select
            value={type}
            onChange={(e) => {
              project(+e.target.value)
              finish('')
            }}
          >
            {types(l).map((x, i) => (
              <option value={i} key={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Maraqlandığınız xidmət', 'Service of interest')}
          <select
            value={id}
            onChange={(e) => {
              set(e.target.value)
              finish('')
            }}
          >
            {materials.map((r) => (
              <option value={r.id} key={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        {options.length ? (
          <label>
            {t('Səth və istiqamət', 'Finish and orientation')}
            <select value={choice} onChange={(e) => finish(e.target.value)}>
              <option value="">—</option>
              {options.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label[l]}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p>
            {t(
              'Rəng və panel istiqaməti ilə bağlı istəklərinizi sorğuda qeyd edin.',
              'Include your preferred colour and panel orientation in the project message.',
            )}
          </p>
        )}
        <strong aria-live="polite">
          {[types(l)[type], s.label, picked?.label[l]].filter(Boolean).join(' · ')}
        </strong>
        <div className="actions">
          <Action href={url}>{t('Sorğuya əlavə et', 'Add to inquiry')}</Action>
          <Action href={s.path} plain>
            {t('Ətraflı', 'Details')}
          </Action>
        </div>
      </div>
    </div>
  )
}
export default function Lab(props) {
  const { mode, links, l } = props,
    t = dual(l)
  if (mode === 6) return <Studio {...props} />
  if (mode !== 3) return <Viewer {...props} />
  return (
    <div className="wrap bottom labLinks">
      {[4, 5, 6].map((n, i) => (
        <a href={links[n].href} key={n}>
          <div>
            <h2>{links[n].title}</h2>
            <p>
              {
                [
                  t(
                    'Bina üzərində fasad həllərini seçin.',
                    'Select façade elements on a project photograph.',
                  ),
                  t(
                    'Şourum nümunələrini müxtəlif bucaqlardan araşdırın.',
                    'Inspect showroom samples from multiple angles.',
                  ),
                  t(
                    'Vizual nümunələrə baxın və xidmət seçin.',
                    'Compare visual references and choose a service.',
                  ),
                ][i]
              }
            </p>
          </div>
          <Photo
            image={
              [props.projects[9].photo, props.services[11].photos[0], props.services[12].photos[0]][i]
            }
          />
          <Icon name="up" size={28} />
        </a>
      ))}
    </div>
  )
}

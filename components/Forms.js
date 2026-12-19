'use client'
import { useEffect, useRef, useState } from 'react'
import { dual, types } from '../lib/shared'
import { read, errors } from '../lib/validation'
import { presentation, submitForm } from '../lib/api'
import { Icon } from './ui'
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
const kinds = ['contact', 'project', 'review']
function Challenge({ l }) {
  const ref = useRef()
  useEffect(() => {
    let id,
      alive = true
    const render = () => {
      if (alive) id = window.turnstile.render(ref.current, { sitekey: siteKey, language: l })
    }
    const tag = document.createElement('script')
    if (window.turnstile) render()
    else {
      tag.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      tag.onload = render
      document.head.appendChild(tag)
    }
    return () => {
      alive = false
      if (id !== undefined) window.turnstile.remove(id)
      tag.remove()
    }
  }, [l])
  return <div ref={ref} />
}
export default function Forms(props) {
  const { l } = props,
    t = dual(l),
    [initial, set] = useState({ kind: 'contact' })
  useEffect(() => {
    const sync = () => {
      const q = new URLSearchParams(location.search),
        kind = q.get('form')
      set({
        kind: kinds.includes(kind) ? kind : 'contact',
        service: q.get('service'),
        type: q.get('type'),
        finish: q.get('finish'),
      })
    }
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const labels = t(['Mesaj', 'Layihə sorğusu', 'Rəy'], ['Contact', 'Project inquiry', 'Review'])
  return (
    <div id="form">
      <noscript>
        <p>
          {t(
            'Formadan istifadə etmək üçün JavaScript-i aktiv edin və ya telefonla əlaqə saxlayın.',
            'Enable JavaScript to use the forms, or use the phone and email links above.',
          )}
        </p>
      </noscript>
      <nav className="tabs">
        {kinds.map((kind, i) => (
          <a
            key={kind}
            href={'?form=' + kind + '#form'}
            aria-current={kind === initial.kind ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault()
              history.pushState(null, '', e.currentTarget.href)
              set({ kind })
            }}
          >
            {labels[i]}
          </a>
        ))}
      </nav>
      <Submission {...props} key={JSON.stringify(initial)} initial={initial} />
    </div>
  )
}
function Submission({ l, services, finishes, initial }) {
  const t = dual(l),
    { kind } = initial,
    project = kind === 'project',
    review = kind === 'review'
  const [issues, warn] = useState({}),
    [status, set] = useState(''),
    [files, show] = useState([]),
    [type, select] = useState(initial.type || ''),
    [ids, check] = useState(initial.service ? [initial.service] : [])
  const input = useRef(),
    request = useRef(),
    summary = useRef()
  const options = finishes.filter((f) => ids.includes(f.serviceId) && f.types.includes(+type))
  const busy = status === 'busy'
  const info = {
    demo: t(
      'Forma yoxlanıldı. Demo rejimində məlumat göndərilmir və saxlanılmır.',
      'Validation passed. This demo did not send or save your information.',
    ),
    busy: t('Göndərilir…', 'Sending…'),
    done: review
      ? t('Rəyiniz yoxlama üçün qəbul edildi.', 'Your review was received for moderation.')
      : t('Müraciətiniz qəbul edildi.', 'Your message was received.'),
    invalid: t('İşarələnmiş sahələri yoxlayın.', 'Check the highlighted fields.'),
    failed: t(
      'Göndərişi təsdiqləmək mümkün olmadı. Telefon və ya e-poçt vasitəsilə əlaqə saxlayın.',
      'Delivery could not be confirmed. Please call or email us.',
    ),
    limit: t(
      'Çox sayda cəhd. 10 dəqiqə sonra yenidən yoxlayın.',
      'Too many attempts. Try again in 10 minutes.',
    ),
    spam: t('Yoxlama uğursuz oldu. Yenidən cəhd edin.', 'Verification failed. Please try again.'),
  }
  function problem(key) {
    return issues[key] && <small id={'error-' + key}>{issues[key]}</small>
  }
  function attrs(key) {
    return {
      name: key,
      'aria-invalid': !!issues[key],
      'aria-describedby': issues[key] ? 'error-' + key : undefined,
    }
  }
  function field(key, label, mode = 'text', max = 120, optional = false) {
    const props = {
      ...attrs(key),
      maxLength: max,
      required: !optional,
      autoComplete: { name: 'name', email: 'email', phone: 'tel', company: 'organization' }[key],
    }
    return (
      <label>
        {label}
        {optional && ' ' + t('(istəyə görə)', '(optional)')}
        {mode === 'area' ? <textarea {...props} rows="4" /> : <input type={mode} {...props} />}
        {problem(key)}
      </label>
    )
  }
  async function send(e) {
    e.preventDefault()
    if (busy) return
    const form = e.currentTarget,
      body = new FormData(form)
    function invalid(obj) {
      warn(obj)
      set('invalid')
      form.querySelector('[name="' + Object.keys(obj)[0] + '"]')?.focus()
    }
    const obj = errors(read(body, kind), l, services, finishes)
    if (Object.keys(obj).length) {
      invalid(obj)
      return
    }
    if (
      files.length > (review ? 1 : 2) ||
      files.some(
        (f) => !['image/jpeg', 'image/webp', 'image/png'].includes(f.type) || f.size > 5 * 1024 * 1024,
      )
    )
      return invalid({
        attachments: t(
          'Şəkillərin sayını, növünü və ölçüsünü yoxlayın.',
          'Check the number, format and size of your images.',
        ),
      })
    warn({})
    if (presentation) {
      set('demo')
      summary.current?.focus()
      return
    }
    set('busy')
    try {
      request.current ??=
        crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
      body.set('requestId', request.current)
      const result = await submitForm(body, review)
      if (result.errors) return invalid(result.errors)
      set(result.state)
    } catch {
      set('failed')
    } finally {
      window.turnstile?.reset()
      summary.current?.focus()
    }
  }
  return (
    <form
      method="post"
      className="fields"
      onSubmit={send}
      noValidate
      onChange={() => {
        request.current = null
        if (status === 'demo') set('')
      }}
    >
      {presentation && (
        <p className="demoNotice">
          {t(
            'Demo rejimi · Məlumatlar yalnız cihazınızda yoxlanılır.',
            'Demo mode · Your information is checked on this device only.',
          )}
        </p>
      )}
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="locale" value={l} />
      <input name="website" tabIndex="-1" autoComplete="off" hidden />
      <div tabIndex="-1" ref={summary} role="status" className={'summary ' + status}>
        {info[status]}
      </div>
      {status === 'done' ? (
        <button
          className="button"
          type="button"
          onClick={() => {
            request.current = null
            show([])
            set('')
          }}
        >
          {t('Yeni müraciət', 'New submission')}
        </button>
      ) : (
        <>
          {field('name', t('Ad və soyad', 'Full name'))}
          {review ? (
            <>
              {field('company', t('Vəzifə / şirkət', 'Position / company'), 'text', 160, true)}
              <label>
                {t('Qiymət', 'Rating')}
                <select {...attrs('rating')} required>
                  <option value="">—</option>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5
                    </option>
                  ))}
                </select>
                {problem('rating')}
              </label>
            </>
          ) : (
            <>
              {field('email', t('E-poçt', 'Email'), 'email', 254)}
              {field('phone', t('Telefon', 'Phone'), 'tel', 28)}
            </>
          )}
          {project && (
            <>
              <label>
                {t('Layihə növü', 'Project type')}
                <select
                  {...attrs('projectType')}
                  required
                  value={type}
                  onChange={(e) => select(e.target.value)}
                >
                  <option value="">—</option>
                  {types(l).map((text, i) => (
                    <option value={i} key={text}>
                      {text}
                    </option>
                  ))}
                </select>
                {problem('projectType')}
              </label>
              {field('location', t('Layihənin ünvanı', 'Project location'), 'text', 220)}
              <fieldset>
                <legend>{t('Maraqlandığınız xidmətlər', 'Services of interest')}</legend>
                <div className="checks">
                  {services.map((s) => (
                    <label key={s.id}>
                      <input
                        type="checkbox"
                        {...attrs('serviceIds')}
                        checked={ids.includes(s.id)}
                        value={s.id}
                        onChange={(e) =>
                          check(e.target.checked ? [...ids, s.id] : ids.filter((x) => x !== s.id))
                        }
                      />
                      {s.label}
                    </label>
                  ))}
                </div>
                {problem('serviceIds')}
              </fieldset>
              {options.length > 0 && (
                <label>
                  {t('Səth və istiqamət', 'Finish and orientation')}
                  <select {...attrs('finish')} defaultValue={initial.finish || ''}>
                    <option value="">—</option>
                    {options.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label[l]}
                      </option>
                    ))}
                  </select>
                  {problem('finish')}
                </label>
              )}
              {field(
                'dimensions',
                t('Təxmini ölçülər, mühəndis hesablaması olmadan', 'Approximate dimensions, unverified'),
                'text',
                200,
                true,
              )}
            </>
          )}
          {field(
            review ? 'review' : 'message',
            review ? t('Rəyiniz', 'Your review') : t('Mesaj', 'Message'),
            'area',
            4000,
          )}
          {(project || review) && (
            <div>
              <label>
                {t('Şəkil (istəyə görə)', 'Image (optional)')} · JPG, PNG, WebP · {review ? '1' : '2'} ×
                5 MB
                <input
                  ref={input}
                  {...attrs('attachments')}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple={project}
                  onChange={(e) => show([...e.target.files])}
                />
              </label>
              {files.map((f, i) => (
                <div className="file" key={i}>
                  {f.name} · {f.type} · {Math.ceil(f.size / 1024)} KB
                  <button
                    type="button"
                    aria-label={t('Sil', 'Remove') + ' ' + f.name}
                    onClick={() => {
                      const dt = new DataTransfer()
                      files.forEach((v, j) => {
                        if (j !== i) dt.items.add(v)
                      })
                      input.current.files = dt.files
                      show([...dt.files])
                      request.current = null
                    }}
                  >
                    <Icon name="close" />
                  </button>
                </div>
              ))}
              {problem('attachments')}
            </div>
          )}
          <div>
            <label className="consent">
              <input type="checkbox" required value="yes" {...attrs('consent')} />
              {review
                ? t(
                    'Rəyimin yoxlanılması üçün məlumatlarımın emalına razıyam.',
                    'I agree to the processing of my information for review moderation.',
                  )
                : t(
                    'Müraciətimə cavab vermək üçün məlumatlarımın emalına razıyam.',
                    'I agree to the processing of my information to respond to this inquiry.',
                  )}
            </label>
            {problem('consent')}
          </div>
          {!presentation && siteKey && <Challenge l={l} />}
          <button type="submit" className="button" disabled={busy}>
            {busy ? info.busy : presentation ? t('Formanı yoxla', 'Check form') : t('Göndər', 'Send')}
            {!presentation && <Icon name="send" />}
          </button>
        </>
      )}
    </form>
  )
}

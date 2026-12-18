import { dual } from './shared.js'
export function errors(data, l, services, finishes) {
  const review = data.kind === 'review',
    project = data.kind === 'project',
    t = dual(l),
    out = {}
  const required = t('Bu sahəni doldurun.', 'Complete this field.')
  const valid = (key, max, needed = true) => {
    const s = data[key] || ''
    if (typeof s !== 'string' || s.length > max || s.includes('\0'))
      out[key] = t('Məlumatı yoxlayın.', 'Check this value.')
    else if (needed && !s.trim()) out[key] = required
  }
  valid('name', 120)
  valid(review ? 'review' : 'message', 4000)
  if (review) {
    valid('company', 160, false)
    if (!/^[1-5]$/.test(data.rating))
      out.rating = t('1–5 arası qiymət seçin.', 'Choose a rating from 1 to 5.')
  } else {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.email.length > 254)
      out.email = t('Düzgün e-poçt ünvanı yazın.', 'Enter a valid email address.')
    if (!/^\+?[\d ().-]{7,28}$/.test(data.phone) || data.phone.replace(/\D/g, '').length < 7)
      out.phone = t('Telefon nömrəsini yoxlayın.', 'Check the phone number.')
  }
  if (project) {
    valid('location', 220)
    valid('dimensions', 200, false)
    if (!/^[0-4]$/.test(data.projectType)) out.projectType = required
    if (
      !data.serviceIds.length ||
      data.serviceIds.length > 18 ||
      !data.serviceIds.every((id) => services.some((s) => s.id === id))
    )
      out.serviceIds = t('Xidmət seçin.', 'Choose a service.')
    if (
      data.finish &&
      !finishes.some(
        (f) =>
          f.id === data.finish &&
          data.serviceIds.includes(f.serviceId) &&
          f.types.includes(+data.projectType),
      )
    )
      out.finish = t('Seçimi yoxlayın.', 'Check your selection.')
  }
  if (data.consent !== 'yes') out.consent = t('Razılığınızı təsdiqləyin.', 'Confirm your consent.')
  return out
}
export function read(form, kind) {
  const data = { kind }
  for (const key of [
    'locale',
    'consent',
    'name',
    ...(kind === 'review' ? ['company', 'review', 'rating'] : ['phone', 'email', 'message']),
    ...(kind === 'project' ? ['location', 'dimensions', 'projectType', 'finish'] : []),
  ]) {
    const value = form.get(key)
    data[key] = typeof value === 'string' ? value.trim() : ''
  }
  if (kind === 'project') data.serviceIds = [...new Set(form.getAll('serviceIds'))]
  return data
}

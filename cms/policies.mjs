const { CMS_URL, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
if (!CMS_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD)
  throw Error('Provide CMS URL and temporary admin credentials')
let token
async function api(endpoint, data) {
  const r = await fetch(CMS_URL + '/' + endpoint, {
    method: data ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  })
  const b = await r.json()
  if (!r.ok) throw Error(endpoint + ' ' + b.errors?.[0]?.message)
  return b.data
}
token = (await api('auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD })).access_token
async function ensure(endpoint, data, match) {
  const existing = (await api(endpoint + '?limit=-1')).find(match)
  return existing || api(endpoint, data)
}
const editorial = [
  'services',
  'projects',
  'partners',
  'translations',
  'testimonials',
  'locations',
  'media',
  'models',
  'site_settings',
]
for (const name of ['Editor', 'Reviewer']) {
  const role = await ensure('roles', { name }, (r) => r.name === name)
  const policy = await ensure(
    'policies',
    { name: 'OZ ' + name, app_access: true, admin_access: false },
    (p) => p.name === 'OZ ' + name,
  )
  await ensure(
    'access',
    { role: role.id, policy: policy.id },
    (a) => a.role === role.id && a.policy === policy.id,
  )
  const existing = await api('permissions?limit=-1')
  for (const collection of [
    ...editorial,
    'technical_documents',
    'redirects',
    'editorial_drafts',
    ...(name === 'Reviewer' ? ['reviews', 'moderation', 'publications'] : []),
  ]) {
    for (const action of collection === 'moderation'
      ? ['read', 'create', 'update']
      : ['read', 'update']) {
      if (
        existing.some(
          (p) => p.policy === policy.id && p.action === action && p.collection === collection,
        )
      )
        continue
      if (
        action === 'update' &&
        !(name === 'Editor'
          ? collection === 'editorial_drafts'
          : ['publications', 'moderation'].includes(collection))
      )
        continue
      const fields = ['*']
      await api('permissions', { policy: policy.id, collection, action, fields })
    }
  }
  console.log(name, 'policy provisioned')
}

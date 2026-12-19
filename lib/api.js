import { isPresentation } from './site-mode.js'

export const presentation = isPresentation(
  process.env.NEXT_PUBLIC_SITE_MODE,
  process.env.NEXT_PUBLIC_RELEASE_APPROVED === 'true',
)

// Multipart data and the idempotency key pass unchanged to the original handlers.
export async function submitForm(body, review) {
  if (presentation) return { state: 'demo' }
  const response = await fetch(review ? '/api/reviews' : '/api/inquiries', {
    method: 'POST',
    body,
    redirect: 'error',
  })
  const { errors, id, status } = await response.json()
  if (errors) return { errors }
  if (
    response.status === (review ? 202 : 201) &&
    id &&
    status === (review ? 'pending-review' : 'received')
  )
    return { state: 'done' }
  return { state: response.status === 429 ? 'limit' : response.status === 403 ? 'spam' : 'failed' }
}

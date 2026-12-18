import { content } from '../../../../lib/content'
export async function GET(req, { params }) {
  const { path } = await params,
    l = req.nextUrl.searchParams.get('locale') || 'az'
  if (!['en', 'az'].includes(l)) return Response.json({ error: 'locale' }, { status: 400 })
  const d = content(l),
    key = path[0],
    id = req.nextUrl.searchParams.get('serviceId')
  const list =
    key === 'technical-documents'
      ? d.documents.filter((doc) => !id || id === doc.serviceId)
      : ['services', 'projects'].includes(key)
        ? d[key]
        : null
  const result = path.length === 1 ? list : path.length === 2 && list?.find((r) => r.id === path[1])
  return result ? Response.json(result) : Response.json({ error: 'missing' }, { status: 404 })
}

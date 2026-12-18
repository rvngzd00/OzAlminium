import { base, paths, preview, content } from '../lib/content'
export default function sitemap() {
  return ['az', 'en'].flatMap((l) =>
    paths
      .filter(
        (path) =>
          preview ||
          !content(l).services.some(
            (s) => s.status === 'needs-owner-input' && path === 'solutions/' + s.id,
          ),
      )
      .map((path) => ({ url: base + '/' + l + (path ? '/' + path : '') })),
  )
}

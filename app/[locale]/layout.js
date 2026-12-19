import './styles.css'
import './editorial.css'
import './gallery.css'
import { notFound } from 'next/navigation'
export default async function Layout({ children, params }) {
  const { locale } = await params
  if (!['az', 'en'].includes(locale)) notFound()
  return (
    <html lang={locale}>
      <head>
        <link
          rel="preload"
          href="/fonts/onest.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}

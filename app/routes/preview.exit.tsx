import { redirect } from 'react-router'
import type { Route } from './+types/preview.exit'
import { previewCookieHeader } from '../lib/preview.server'

/** Only paths on this site, so the link cannot send people elsewhere. */
function localPath(request: Request): string {
  const { origin, searchParams } = new URL(request.url)
  const target = searchParams.get('url') ?? '/'
  if (!target.startsWith('/') || !URL.canParse(target, origin)) return '/'

  const url = new URL(target, origin)
  return url.origin === origin && !url.pathname.startsWith('//')
    ? url.pathname
    : '/'
}

export async function loader({ request }: Route.LoaderArgs) {
  return redirect(localPath(request), {
    headers: { 'Set-Cookie': await previewCookieHeader(false) },
  })
}

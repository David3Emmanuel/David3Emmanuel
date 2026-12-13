import { redirect } from 'react-router'
import type { Route } from './+types/preview'
import { previewCookieHeader } from '../lib/preview.server'

export async function loader({ request }: Route.LoaderArgs) {
  const requestUrl = new URL(request.url)
  const secret = requestUrl.searchParams.get('secret')
  const redirectTo = requestUrl.searchParams.get('url')
  const status = requestUrl.searchParams.get('status')

  if (!secret || secret !== process.env.PREVIEW_SECRET) {
    throw new Response('Invalid token', { status: 401 })
  }

  const isDraft = status !== 'published'
  const cookie = await previewCookieHeader(isDraft)

  return redirect(redirectTo || '/', {
    headers: { 'Set-Cookie': cookie },
  })
}

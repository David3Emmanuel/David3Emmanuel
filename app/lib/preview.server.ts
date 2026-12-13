import { createCookie } from 'react-router'

/**
 * Signed with PREVIEW_SECRET, so visitors cannot switch preview mode on by
 * setting the cookie themselves.
 */
function previewCookie() {
  const secret = process.env.PREVIEW_SECRET
  if (!secret) return null

  return createCookie('preview_mode', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60,
    secrets: [secret],
  })
}

export async function isPreviewRequest(request: Request): Promise<boolean> {
  const value = await previewCookie()?.parse(request.headers.get('Cookie'))
  return value === 'draft'
}

export async function previewCookieHeader(isDraft: boolean): Promise<string> {
  const cookie = previewCookie()
  if (!cookie) throw new Error('PREVIEW_SECRET is not set')

  return isDraft
    ? cookie.serialize('draft')
    : cookie.serialize('', { maxAge: 0 })
}

import { json, makeSession, same, sessionCookie, missing, type Env } from './_auth'

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const gone = missing(env).filter((k) => k === 'ADMIN_PASSWORD' || k === 'ADMIN_SESSION_SECRET')
  if (gone.length) return json({ error: 'Admin is not set up yet: missing ' + gone.join(', ') }, 503)
  const body = (await request.json().catch(() => ({}))) as { password?: string }
  if (!body.password || !(await same(body.password, env.ADMIN_PASSWORD!))) {
    return json({ error: 'unauthorised' }, 401)
  }
  const value = await makeSession(env.ADMIN_SESSION_SECRET!)
  return json({ ok: true }, 200, { 'set-cookie': sessionCookie(value, 12 * 3600) })
}

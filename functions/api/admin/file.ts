import { branch, checkSession, gh, json, missing, type Env } from './_auth'

/** Only content files can be read or written, never arbitrary repo paths. */
const ALLOWED = /^content\/(pages\/)?[a-z0-9-]+\.json$/

const utf8ToB64 = (s: string) => btoa(unescape(encodeURIComponent(s)))
const b64ToUtf8 = (s: string) => decodeURIComponent(escape(atob(s.replace(/\s/g, ''))))

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await checkSession(request, env))) return json({ error: 'unauthorised' }, 401)
  const gone = missing(env)
  if (gone.length) return json({ error: 'Not set up yet: missing ' + gone.join(', ') }, 503)
  const path = new URL(request.url).searchParams.get('path') || ''
  if (!ALLOWED.test(path)) return json({ error: 'That file cannot be edited here.' }, 400)

  const res = await gh(env, `/contents/${path}?ref=${branch(env)}`)
  if (!res.ok) return json({ error: 'Could not read the file from GitHub (' + res.status + ')' }, 502)
  const data = (await res.json()) as { content: string; sha: string }
  return json({ path, sha: data.sha, json: JSON.parse(b64ToUtf8(data.content)) })
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await checkSession(request, env))) return json({ error: 'unauthorised' }, 401)
  const gone = missing(env)
  if (gone.length) return json({ error: 'Not set up yet: missing ' + gone.join(', ') }, 503)

  const body = (await request.json().catch(() => ({}))) as { path?: string; json?: unknown; sha?: string; message?: string }
  if (!body.path || !ALLOWED.test(body.path)) return json({ error: 'That file cannot be edited here.' }, 400)
  if (body.json === undefined) return json({ error: 'Nothing to save.' }, 400)

  const res = await gh(env, `/contents/${body.path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message: body.message || 'Content update from the admin panel',
      content: utf8ToB64(JSON.stringify(body.json, null, 1) + '\n'),
      sha: body.sha,
      branch: branch(env),
    }),
  })
  const data = (await res.json().catch(() => ({}))) as { content?: { sha: string }; message?: string }
  if (!res.ok) return json({ error: data.message || 'GitHub refused the save (' + res.status + ')' }, 502)
  return json({ ok: true, sha: data.content?.sha })
}

import { branch, checkSession, gh, json, missing, type Env } from './_auth'

const TYPES: Record<string, string> = {
  'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/avif': 'avif', 'image/svg+xml': 'svg',
}
const MAX = 8 * 1024 * 1024

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await checkSession(request, env))) return json({ error: 'unauthorised' }, 401)
  const gone = missing(env)
  if (gone.length) return json({ error: 'Not set up yet: missing ' + gone.join(', ') }, 503)

  const form = await request.formData().catch(() => null)
  const file = form?.get('file')
  if (!(file instanceof File)) return json({ error: 'No image was sent.' }, 400)
  const ext = TYPES[file.type]
  if (!ext) return json({ error: 'That is not an image the site can use (png, jpg, webp, avif, svg).' }, 400)
  if (file.size > MAX) return json({ error: 'That image is larger than 8 MB. Please shrink it first.' }, 400)

  const safe = (file.name || 'photo').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'photo'
  const path = `packages/site/public/img/uploads/${Date.now().toString(36)}-${safe}.${ext}`
  const bytes = new Uint8Array(await file.arrayBuffer())
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)

  const res = await gh(env, `/contents/${path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message: 'Image uploaded from the admin panel',
      content: btoa(bin),
      branch: branch(env),
    }),
  })
  if (!res.ok) return json({ error: 'Upload failed (' + res.status + ')' }, 502)
  return json({ ok: true, path: '/img/uploads/' + path.split('/').pop() })
}

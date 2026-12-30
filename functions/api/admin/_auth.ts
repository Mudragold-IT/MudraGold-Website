/** Session helpers for the content admin. Underscore prefix: not a route. */
export type Env = {
  ADMIN_PASSWORD?: string
  ADMIN_SESSION_SECRET?: string
  GITHUB_TOKEN?: string
  GITHUB_REPO?: string
  GITHUB_BRANCH?: string
}

export const COOKIE = 'mg_admin'
const HOURS = 12

export function missing(env: Env): string[] {
  const need: [string, string | undefined][] = [
    ['ADMIN_PASSWORD', env.ADMIN_PASSWORD],
    ['GITHUB_TOKEN', env.GITHUB_TOKEN],
  ]
  return need.filter(([, v]) => !v).map(([k]) => k)
}

/**
 * The key that signs the session cookie.
 *
 * ADMIN_SESSION_SECRET when it is set, which is the right way: a separate secret
 * means a session cannot be forged from the password alone. When it is absent we
 * derive one from ADMIN_PASSWORD instead, so the panel still works with the one
 * value the office actually has to keep. That fallback is weaker - anyone who
 * learns the password could also mint a session - so set the secret when you can.
 */
export async function sessionKey(env: Env): Promise<string | null> {
  if (env.ADMIN_SESSION_SECRET) return env.ADMIN_SESSION_SECRET
  if (!env.ADMIN_PASSWORD) return null
  const base = await crypto.subtle.importKey('raw', enc.encode(env.ADMIN_PASSWORD), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', base, enc.encode('mudra-gold admin session key v1'))
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
}

const enc = new TextEncoder()

async function key(secret: string) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}

export async function sign(secret: string, payload: string): Promise<string> {
  const sig = await crypto.subtle.sign('HMAC', await key(secret), enc.encode(payload))
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=+$/, '')
}

export async function makeSession(secret: string): Promise<string> {
  const exp = String(Date.now() + HOURS * 3600 * 1000)
  return exp + '.' + (await sign(secret, exp))
}

export async function checkSession(request: Request, env: Env): Promise<boolean> {
  const secret = await sessionKey(env)
  if (!secret) return false
  const raw = request.headers.get('cookie') || ''
  const hit = raw.split(';').map((c) => c.trim()).find((c) => c.startsWith(COOKIE + '='))
  if (!hit) return false
  const value = decodeURIComponent(hit.slice(COOKIE.length + 1))
  const [exp, sig] = value.split('.')
  if (!exp || !sig) return false
  if (Number(exp) < Date.now()) return false
  return (await sign(secret, exp)) === sig
}

export function sessionCookie(value: string, maxAgeSeconds: number): string {
  return `${COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSeconds}`
}

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  })
}

/** Constant-time compare so a wrong password cannot be timed. */
export async function same(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ])
  const x = new Uint8Array(ha), y = new Uint8Array(hb)
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}

export async function gh(env: Env, path: string, init: RequestInit = {}): Promise<Response> {
  const repo = env.GITHUB_REPO || 'Sanskar-25may/mudra-gold-site'
  return fetch(`https://api.github.com/repos/${repo}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: 'application/vnd.github+json',
      'user-agent': 'mudra-gold-admin',
      'content-type': 'application/json',
      ...(init.headers || {}),
    },
  })
}

export const branch = (env: Env) => env.GITHUB_BRANCH || 'main'

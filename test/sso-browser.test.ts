// What single sign-out rests on, in a real browser: a page on one app's host
// can end the Cheese ID session on another host of the same site. Kanidm's
// session cookie is host-only, Secure, HttpOnly and SameSite=Lax, and its
// GET /ui/logout ends the session it is sent with. Two HTTPS hosts on one
// made-up site stand in for an app and Cheese ID.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer, type Server } from 'node:https'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, type Browser } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { LOGOUT_REQUEST } from '../shared/utils/sso'

const SITE = 'cheese.test'
let browser: Browser | undefined
let server: Server
let port = 0
let dir = ''
const logouts: (string | undefined)[] = []

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'rind-sso-'))
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', `/CN=*.${SITE}`,
    '-keyout', join(dir, 'key.pem'), '-out', join(dir, 'cert.pem')], { stdio: 'ignore' })
  server = createServer({ key: readFileSync(join(dir, 'key.pem')), cert: readFileSync(join(dir, 'cert.pem')) }, (req, res) => {
    const host = req.headers.host?.split(':')[0]
    if (host === `auth.${SITE}` && req.url === '/ui/login') {
      // As Kanidm sets its bearer cookie (server/core/src/https/views/cookies.rs).
      res.writeHead(200, { 'set-cookie': 'bearer=session-1; Path=/; Secure; HttpOnly; SameSite=Lax', 'content-type': 'text/html' })
      return res.end('signed in')
    }
    if (host === `auth.${SITE}` && req.url === '/ui/logout') {
      logouts.push(req.headers.cookie)
      // As Kanidm answers: a redirect, from a resource no other origin may read.
      res.writeHead(303, { 'location': '/ui/login', 'cross-origin-resource-policy': 'same-origin' })
      return res.end()
    }
    if (host === `app.${SITE}` || host === 'app.elsewhere.test') {
      res.writeHead(200, { 'content-type': 'text/html' })
      return res.end('<!doctype html><title>app</title>')
    }
    res.writeHead(404).end()
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  port = (server.address() as AddressInfo).port
  browser = await chromium.launch({ args: [`--host-resolver-rules=MAP *.${SITE} 127.0.0.1, MAP app.elsewhere.test 127.0.0.1`, '--ignore-certificate-errors'] })
}, 60_000)

afterAll(async () => {
  await browser?.close()
  server?.close()
  if (dir) rmSync(dir, { recursive: true, force: true })
})

describe('signing out of Cheese ID from an app', () => {
  it('sends Cheese ID its session cookie from another host of the same site', async () => {
    const page = await browser!.newPage()
    await page.goto(`https://auth.${SITE}:${port}/ui/login`)
    await page.goto(`https://app.${SITE}:${port}/`)
    // Cross-Origin-Resource-Policy makes the answer a network error; the request has been made by then.
    await page.evaluate(async ([url, init]) => {
      await fetch(url, init).catch(() => {})
    }, [`https://auth.${SITE}:${port}/ui/logout`, LOGOUT_REQUEST] as const)
    expect(logouts).toEqual(['bearer=session-1'])
    await page.close()
  })

  it('only works within the site: from another site the cookie stays home', async () => {
    logouts.length = 0
    const page = await browser!.newPage()
    await page.goto(`https://auth.${SITE}:${port}/ui/login`)
    await page.goto(`https://app.elsewhere.test:${port}/`)
    await page.evaluate(async ([url, init]) => {
      await fetch(url, init).catch(() => {})
    }, [`https://auth.${SITE}:${port}/ui/logout`, LOGOUT_REQUEST] as const)
    expect(logouts).toEqual([undefined])
    await page.close()
  })
})

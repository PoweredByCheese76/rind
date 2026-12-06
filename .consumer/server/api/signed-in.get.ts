// The server half: a layer's shared/utils reach the app's server too.
export default defineEventHandler((event) => {
  for (const c of signedInCookies(getRequestURL(event).hostname, nowSeconds(), getRequestHeader(event, 'cookie'))) appendResponseHeader(event, 'set-cookie', c)
  return { ended: sessionEnded(getRequestHeader(event, 'cookie')), silent: silentClaim(getRequestHeader(event, 'cookie')) }
})

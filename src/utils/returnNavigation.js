const safeReturnPaths = new Set(['/', '/addresses', '/checkout'])

export function getSafeReturnPath(value) {
  if (
    typeof value !== 'string'
    || value.length > 2048
    || !value.startsWith('/')
    || value.startsWith('//')
    || value.includes('\\')
    || [...value].some((character) => character.charCodeAt(0) < 0x20)
  ) {
    return '/'
  }

  try {
    const url = new URL(value, window.location.origin)
    if (
      url.origin !== window.location.origin
      || !safeReturnPaths.has(url.pathname)
      || url.username
      || url.password
    ) {
      return '/'
    }
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return '/'
  }
}

export function getLoginPath(returnPath) {
  const safePath = getSafeReturnPath(returnPath)
  return `/login?returnTo=${encodeURIComponent(safePath)}`
}

export function getVerifyOtpPath(returnPath) {
  const safePath = getSafeReturnPath(returnPath)
  return `/verify-otp?returnTo=${encodeURIComponent(safePath)}`
}

// The guarded bootstrap is the only code allowed to request Vercel Insights.
;(() => {
  'use strict'
  // Do not trust a foreign or previously initialized queue; never load twice.
  if ('va' in window || 'vaq' in window) return
  window.va = function () {
    (window.vaq = window.vaq || []).push(arguments)
  }
  // A hostname can identify a person or a private tenant. Keep only exact, known
  // public origins for aggregate attribution, never suffix matches.
  const publicReferrers = new Set([
    'google.com','www.google.com','google.es','www.google.es','google.co.uk','www.google.co.uk',
    'bing.com','www.bing.com','baidu.com','www.baidu.com','duckduckgo.com','search.brave.com',
    'github.com','chatgpt.com','chat.openai.com','perplexity.ai','www.perplexity.ai',
    'copilot.microsoft.com','gemini.google.com','claude.ai','grok.com','x.com','twitter.com','t.co',
    'linkedin.com','www.linkedin.com','reddit.com','www.reddit.com','news.ycombinator.com',
    'bsky.app','youtube.com','www.youtube.com','youtu.be'
  ].map(host => 'https://'+host))
  const beforeSend = event => {
    const production = 'https://agentdrills.vercel.app'
    if (!event || event.type !== 'pageview' || typeof event.url !== 'string' || location.origin !== production) return null
    try {
      if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' ||
          window.doNotTrack === '1' || localStorage.getItem('va-disable') !== null ||
          localStorage.getItem('__va_attribution') !== null || document.querySelector('[data-flag-values]')) return null
      const url = new URL(event.url)
      const page = new URL(location.href)
      const canonical = new URL(document.querySelector('link[rel="canonical"]').href)
      if (url.origin !== production || page.origin !== production || canonical.origin !== production ||
          url.pathname !== canonical.pathname || page.pathname !== canonical.pathname ||
          url.username || url.password || canonical.username || canonical.password ||
          page.username || page.password || canonical.search || canonical.hash ||
          url.searchParams.has('__analytics_test') || page.searchParams.has('__analytics_test')) return null
      // beforeSend has no referrer field. Insights sends document.referrer separately
      // for cross-origin arrivals. Keep coarse origin-only attribution, not full URLs.
      if (document.referrer) {
        const referrer = new URL(document.referrer)
        // The current Insights script does not forward same-origin referrers.
        // Unknown external hosts are suppressed as well as full external paths.
        if (referrer.username || referrer.password || referrer.search || referrer.hash ||
            (referrer.origin !== production && (!publicReferrers.has(referrer.origin) || referrer.pathname !== '/'))) return null
      }
      url.search = ''
      url.hash = ''
      return {type:'pageview', url:url.href}
    } catch {
      return null
    }
  }
  // Install the documented queue hook before asking the browser to fetch the SDK.
  // A blocked or invalid initial page stays offline; the hook still checks events.
  window.va('beforeSend', beforeSend)
  if (!beforeSend({type:'pageview',url:location.href})) return
  const script = document.createElement('script')
  script.src = '/_vercel/insights/script.js'
  document.head.appendChild(script)
})()

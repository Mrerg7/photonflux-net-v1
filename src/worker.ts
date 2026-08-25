const CANONICAL_HOST = 'photonflux.net';

interface Env {
  ASSETS: Fetcher;
}

function toCanonicalUrl(requestUrl: URL): URL {
  const canonical = new URL(requestUrl.toString());
  canonical.protocol = 'https:';
  canonical.hostname = CANONICAL_HOST;
  // Drop fragments; keep query for deep links but normalize path.
  canonical.hash = '';

  if (canonical.pathname.endsWith('/index.html')) {
    canonical.pathname = canonical.pathname.slice(0, -'/index.html'.length) || '/';
  }

  if (canonical.pathname !== '/' && !canonical.pathname.endsWith('/')) {
    canonical.pathname = `${canonical.pathname}/`;
  }

  return canonical;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const hostHeader = request.headers.get('host')?.split(':')[0]?.toLowerCase();
    const canonical = toCanonicalUrl(url);

    const hostMismatch =
      url.hostname.toLowerCase() !== CANONICAL_HOST ||
      (hostHeader != null && hostHeader !== CANONICAL_HOST);

    const needsRedirect =
      url.protocol !== 'https:' ||
      hostMismatch ||
      url.pathname !== canonical.pathname;

    if (needsRedirect) {
      // Preserve query string on the canonical host/path.
      const location = new URL(canonical.toString());
      location.search = url.search;
      return Response.redirect(location.toString(), 301);
    }

    const assetResponse = await env.ASSETS.fetch(request);

    // Reinforce canonical for crawlers even when serving the apex page.
    const headers = new Headers(assetResponse.headers);
    headers.set('Link', `<${canonical.origin}${canonical.pathname}>; rel="canonical"`);
    headers.set('X-Robots-Tag', 'index, follow, max-image-preview:large');

    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  },
} satisfies ExportedHandler<Env>;

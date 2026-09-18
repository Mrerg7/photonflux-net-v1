const CANONICAL_HOST = 'photonflux.net';

interface Env {
  ASSETS: Fetcher;
}

/** True for HTML-like paths that should use a trailing slash. Asset files keep their extension. */
function isHtmlPath(pathname: string): boolean {
  if (pathname === '/' || pathname.endsWith('/')) return true;
  if (pathname.endsWith('/index.html') || pathname.endsWith('.html') || pathname.endsWith('.htm')) {
    return true;
  }
  // Paths with a file extension (e.g. .css, .js, .svg) are assets — do not force a slash.
  const lastSegment = pathname.split('/').pop() ?? '';
  return !lastSegment.includes('.');
}

function toCanonicalUrl(requestUrl: URL): URL {
  const canonical = new URL(requestUrl.toString());
  canonical.protocol = 'https:';
  canonical.hostname = CANONICAL_HOST;
  canonical.hash = '';

  if (canonical.pathname.endsWith('/index.html') || canonical.pathname.endsWith('/index.htm')) {
    canonical.pathname = canonical.pathname.slice(0, canonical.pathname.lastIndexOf('/')) || '/';
  }

  if (isHtmlPath(canonical.pathname) && canonical.pathname !== '/' && !canonical.pathname.endsWith('/')) {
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

    // Only normalize trailing slashes for HTML routes — never for hashed assets.
    const pathMismatch = isHtmlPath(url.pathname) && url.pathname !== canonical.pathname;

    const needsRedirect =
      url.protocol !== 'https:' ||
      hostMismatch ||
      pathMismatch;

    if (needsRedirect) {
      const location = new URL(canonical.toString());
      // For asset paths that only need host/protocol fixes, keep the original pathname.
      if (!isHtmlPath(url.pathname)) {
        location.pathname = url.pathname;
      }
      location.search = url.search;
      return Response.redirect(location.toString(), 301);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get('content-type') ?? '';

    // Canonical Link header only on HTML documents.
    if (!contentType.includes('text/html')) {
      return assetResponse;
    }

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

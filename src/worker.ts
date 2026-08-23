const CANONICAL_HOST = 'photonflux.net';

interface Env {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const canonical = new URL(url.toString());

    canonical.protocol = 'https:';
    canonical.hostname = CANONICAL_HOST;

    if (url.pathname.endsWith('/index.html')) {
      canonical.pathname = url.pathname.slice(0, -'/index.html'.length) || '/';
    }

    if (canonical.pathname !== '/' && !canonical.pathname.endsWith('/')) {
      canonical.pathname = `${canonical.pathname}/`;
    }

    if (
      url.protocol !== canonical.protocol ||
      url.hostname !== canonical.hostname ||
      url.pathname !== canonical.pathname
    ) {
      return Response.redirect(canonical.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;

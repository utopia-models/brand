// brand.utopiamodels.ai: static assets (Storybook at /, the kit at /v1/*). /v1/* is a public CDN: CORS open so any Utopia site can import it.
export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(request);
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/v1/")) return res;
    const r = new Response(res.body, res);
    r.headers.set("Access-Control-Allow-Origin", "*");
    r.headers.set("Cache-Control", "public, max-age=300");
    return r;
  },
};

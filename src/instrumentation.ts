export async function register() {
  // Node's built-in fetch doesn't honor HTTP_PROXY/HTTPS_PROXY. Some dev/CI
  // environments route all outbound HTTPS through a local proxy, so route
  // server-side fetches (Supabase, link scraping, etc.) through it when set.
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.HTTPS_PROXY) {
    const { setGlobalDispatcher, ProxyAgent } = await import("undici");
    setGlobalDispatcher(new ProxyAgent(process.env.HTTPS_PROXY));
  }
}

// Shared by the API functions: every request must carry the shop's app key, which is kept as
// the Pages secret APP_KEY and typed once into the app (Settings → Smart features).
export const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
export function checkKey(request, env) {
  const want = env.APP_KEY || "";
  const got = request.headers.get("x-app-key") || "";
  if (!want) return json({ error: "App key not set up on the server yet" }, 503);
  if (got.length !== want.length) return json({ error: "Wrong app key" }, 401);
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ got.charCodeAt(i);
  return diff ? json({ error: "Wrong app key" }, 401) : null;
}

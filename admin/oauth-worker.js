// ---------------------------------------------------------------------------
// GitHub OAuth helper for Decap CMS — deploy as a Cloudflare Worker (free).
//
// It lets /admin log you in with your GitHub account without ever putting a
// GitHub token in the browser. The two secrets live only in the Worker.
//
// Set these as Worker variables (Settings → Variables and Secrets):
//   GITHUB_CLIENT_ID      (from your GitHub OAuth App)
//   GITHUB_CLIENT_SECRET  (from your GitHub OAuth App — mark it "Encrypt")
//
// Your GitHub OAuth App's "Authorization callback URL" must be:
//   https://<your-worker-subdomain>.workers.dev/callback
// ---------------------------------------------------------------------------

const AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const TOKEN_URL = "https://github.com/login/oauth/access_token";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Step 1 — Decap sends the user here to begin sign-in.
    if (url.pathname === "/auth") {
      const authorize = new URL(AUTHORIZE_URL);
      authorize.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
      authorize.searchParams.set("redirect_uri", `${url.origin}/callback`);
      authorize.searchParams.set("scope", url.searchParams.get("scope") || "repo");
      authorize.searchParams.set("state", crypto.randomUUID());
      return Response.redirect(authorize.toString(), 302);
    }

    // Step 2 — GitHub redirects back here with a code; swap it for a token.
    if (url.pathname === "/callback") {
      const code = url.searchParams.get("code");
      if (!code) return new Response("Missing ?code", { status: 400 });

      const res = await fetch(TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
        }),
      });
      const data = await res.json();

      const ok = Boolean(data.access_token);
      const status = ok ? "success" : "error";
      const content = ok
        ? { token: data.access_token, provider: "github" }
        : { error: data.error_description || data.error || "No token returned" };
      const message = `authorization:github:${status}:${JSON.stringify(content)}`;

      const html = `<!doctype html><html><body>
<script>
(function () {
  var message = ${JSON.stringify(message)};
  function receive(e) {
    if (window.opener) window.opener.postMessage(message, e.origin);
    window.removeEventListener("message", receive, false);
  }
  window.addEventListener("message", receive, false);
  if (window.opener) window.opener.postMessage("authorizing:github", "*");
})();
</script>
<p>${ok ? "Signed in — you can close this window." : "Sign-in failed. Close this window and try again."}</p>
</body></html>`;
      return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    return new Response("Decap OAuth helper is running. Start at /auth.", {
      headers: { "Content-Type": "text/plain" },
    });
  },
};

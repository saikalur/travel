# Trips Admin (Decap CMS) — setup

The admin lives at **https://travel.kalur.com/admin/**. It lets you list, add and
edit trips through a form; each change is committed to this repo (the `trips/`
folder). You sign in with your **GitHub account** — no shared password.

Because the site is on GitHub Pages (static hosting), sign-in needs one small
free helper you deploy once: a Cloudflare Worker that holds the OAuth secret.
After that, you never touch it again.

> Privacy note: this repo is **public**, so everything in `trips/` is publicly
> visible on GitHub even though `/admin` requires login. The login protects
> *editing*, not the data.

---

## One-time setup

### 1. Create a GitHub OAuth App
1. Go to **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App**
   (https://github.com/settings/developers).
2. Fill in:
   - **Application name:** `Travel CMS`
   - **Homepage URL:** `https://travel.kalur.com`
   - **Authorization callback URL:** `https://travel-cms-auth.<your-subdomain>.workers.dev/callback`
     *(you'll get the real Worker URL in step 2 — come back and paste it here)*
3. Click **Register application**. Copy the **Client ID**. Click
   **Generate a new client secret** and copy the **Client Secret** (shown once).

### 2. Deploy the Cloudflare Worker
1. Create a free account at https://dash.cloudflare.com and go to
   **Workers & Pages → Create → Create Worker**. Name it e.g. `travel-cms-auth`,
   Deploy, then **Edit code**.
2. Replace the starter code with the contents of
   [`admin/oauth-worker.js`](admin/oauth-worker.js) and **Deploy**.
3. In the Worker's **Settings → Variables and Secrets**, add:
   - `GITHUB_CLIENT_ID` = your Client ID
   - `GITHUB_CLIENT_SECRET` = your Client Secret  *(choose **Encrypt**)*
   Save/Deploy.
4. Copy the Worker's URL (looks like
   `https://travel-cms-auth.<your-subdomain>.workers.dev`).
5. Go back to the GitHub OAuth App (step 1) and make sure the **callback URL**
   is exactly `<that Worker URL>/callback`.

### 3. Point the CMS at your Worker
In [`admin/config.yml`](admin/config.yml), set `base_url` to your Worker URL
(no trailing slash):

```yaml
backend:
  name: github
  repo: saikalur/travel
  branch: main
  base_url: https://travel-cms-auth.<your-subdomain>.workers.dev
```

Commit and push. (Tell Claude the Worker URL and this edit can be done for you.)

### 4. Use it
Open **https://travel.kalur.com/admin/**, click **Login with GitHub**, approve
once, and you're in. Add a trip → it commits to `trips/` and goes live.

---

## Notes
- The `trips/` folder is seeded with the six trips already published on the site.
  Your full hand-written history (`trips.md`) is kept **locally, uncommitted** —
  it was held back because this repo is public and it contains private names and
  family events. To publish it, either make the repo private, or decide it's okay
  as public and have it imported.
- Each trip file has `title`, `year`, and optional `date`, `location`,
  `people`, `link` (to a guide page), and `notes`.

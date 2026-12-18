# Portfolio admin

This single-owner Rails app manages project stories, display name, contact links and additional work. Saving a draft keeps the current published data available. Publishing replaces the JSON snapshot exposed by `GET /api/portfolio`. A fresh frontend build consumes that snapshot when you supply the file explicitly.

## Local review

From `cms/`, with Ruby 3.3 or newer and Bundler installed:

```sh
bundle install
bin/rails db:prepare
export ADMIN_PASSWORD_DIGEST="$(bundle exec ruby -rbcrypt -rio/console -e 'print BCrypt::Password.create(IO.console.getpass("Owner password: "))')"
bin/rails server -b 127.0.0.1
```

Open `http://127.0.0.1:3000/admin`. Use a strong password of at most 72 bytes. The bcrypt digest belongs in the runtime environment. To rotate the password, replace the digest and restart the app. Changing the digest also invalidates existing sign-ins.

After publishing, run these commands from the repository root to build the new public pages:

```sh
curl --fail --silent --show-error http://127.0.0.1:3000/api/portfolio -o /tmp/published-portfolio.json
npm --prefix site ci
PORTFOLIO_CONTENT_STDIN=1 npm --prefix site run build < /tmp/published-portfolio.json
npm --prefix site run check
```

Use an HTTPS URL when fetching a snapshot from a hosted CMS. The website can build from the checked-in content when the CMS is unavailable. If you explicitly configure a snapshot and it is invalid or missing, the build fails so an older copy cannot silently replace the intended content.

## Hosting

The CMS needs a Ruby service and a persistent PostgreSQL database. Keep `cms/`, `shared/` and `site/content.json` in the deployment checkout. Set `RAILS_ENV=production`, `DATABASE_URL`, `SECRET_KEY_BASE` and `ADMIN_PASSWORD_DIGEST` as environment variables. From `cms/`, install the bundle, run `bin/rails db:prepare` on release, then start `bundle exec puma -p "$PORT"`. The platform must serve HTTPS. Use `TRUST_TLS_PROXY=1` only behind a trusted TLS termination proxy that prevents direct access to Puma. The database seed is idempotent and preserves existing edits. Run one CMS instance while sign-in throttling uses its in-memory cache.

For a free Render web service, use the native Ruby runtime and leave the **Root Directory** blank so both the CMS and shared content are available. Configure the four production environment variables above and set `BUNDLE_WITHOUT=development:test` for both build and runtime. Set `TRUST_TLS_PROXY=1` when Render terminates HTTPS for the service.

| Render setting | Value |
| --- | --- |
| Build command | `cd cms && bundle install` |
| Start command | `cd cms && bundle exec rails db:prepare && exec bundle exec puma -b "tcp://0.0.0.0:$PORT"` |
| Health check path | `/up` |

Use a direct PostgreSQL connection for migrations. With Neon, use its direct connection string with TLS enabled, rather than the pooled endpoint. For a paid Render service, move `db:prepare` to the pre-deploy command and keep the start command focused on Puma.

## Connect the public site to publishing

1. Deploy the CMS first. Verify `/admin` and confirm `/api/portfolio` returns the seeded published data over HTTPS.
2. Create a new [Cloudflare Pages project](https://developers.cloudflare.com/pages/get-started/git-integration/) or [Render Static Site](https://render.com/docs/static-sites) from this repository. Choose `main` as the production branch and leave the project root at the repository root. Set the build command to `npm --prefix site ci --omit=dev && npm --prefix site run build && npm --prefix site run check` and the output directory to `site/dist`. Use Node.js 22 or newer.
3. Set `PORTFOLIO_CONTENT_URL` in the public site's production build environment, for example `https://your-cms.example.com/api/portfolio`. Start a build to verify the CMS connection. An unavailable or invalid configured snapshot causes the build to fail.
4. Create a deploy hook for the **new public site** through [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/deploy-hooks/) or [Render](https://render.com/docs/deploy-hooks). In Cloudflare, select `main` for the hook. Copy the exact URL to the CMS runtime secret `PUBLIC_SITE_DEPLOY_HOOK_URL`. The URL can trigger deployments and should be treated like a password.
5. Publish a small update and verify it at the new host's default URL when the build finishes. If the dashboard cannot confirm a deploy request, the snapshot stays published. Check the hosting dashboard before using **Rebuild public site** to retry.
6. Connect the custom domain after verifying the new deployment and HTTPS. The old project does not need any configuration change.

Media and fixed page copy still live in the source repository. The CMS host and database need to be provisioned separately.

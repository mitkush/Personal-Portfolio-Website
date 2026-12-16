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
PORTFOLIO_CONTENT_FILE=/tmp/published-portfolio.json npm --prefix site run build
npm --prefix site run check
```

Use an HTTPS URL when fetching a snapshot from a hosted CMS. The website can build from the checked-in content when the CMS is unavailable. If you explicitly configure a snapshot and it is invalid or missing, the build fails so an older copy cannot silently replace the intended content.

## Hosting

The CMS needs a Ruby service and a persistent PostgreSQL database. Keep `cms/`, `shared/` and `site/content.json` in the deployment checkout. Set `RAILS_ENV=production`, `DATABASE_URL`, `SECRET_KEY_BASE` and `ADMIN_PASSWORD_DIGEST` as environment variables. From `cms/`, install the bundle, run `bin/rails db:prepare` on release, then start `bundle exec puma -p "$PORT"`. The platform must serve HTTPS. Use `TRUST_TLS_PROXY=1` only behind a trusted TLS termination proxy that prevents direct access to Puma. The database seed is idempotent and preserves existing edits. Run one CMS instance while sign-in throttling uses its in-memory cache.

This first increment leaves media and fixed page copy in the source repository. Production provisioning, custom domain setup and an automatic rebuild trigger are separate deployment steps.

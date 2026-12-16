# Mitanshu Kushwah — portfolio

The new portfolio lives in `site/`. The original 2022 website remains in the repository root for reference. Netlify builds the new site only after this branch is merged or selected for a deploy preview.

## Run locally

Requires Node.js 22 or newer. The optional local preview command uses Python 3.

```sh
npm --prefix site ci
npm --prefix site run build
npm --prefix site run check
npm --prefix site run preview
# http://127.0.0.1:4173
```

## Structure

- `site/content.json`: project stories, contribution details, stacks and contact links.
- `site/build.mjs`: static page templates and generation.
- `site/public/style.css`: responsive layout and semantic light/dark colour tokens.
- `site/public/site.js`: system/light/dark preference, mobile navigation, filters and copy-email.
- `site/public/assets/`: approved transparent portrait and favicon.
- `site/dist/`: generated output, deliberately ignored. Every build starts clean.

Home, Work, About and Contact have separate pages. Eight project stories, AI evaluation practice and additional drilling/blasting experience come from the supplied portfolio material. HRMS ERP uses product-focused wording. Illustrations are explicitly labelled conceptual; they are not screenshots of deployed products.

The approved portrait is preserved with its natural transparent painted edges. Do not substitute an earlier avatar or flatten its background. Light/dark/system themes use CSS variables and persist locally. Content remains readable without JavaScript.

## Hosting

Netlify uses `netlify.toml`; other static hosts should run `npm --prefix site ci && npm --prefix site run build` and serve `site/dist/`, supporting directory indexes and `404.html`. No production domain is hard-coded. Connect the owned domain in the chosen host after reviewing the deployment. Opening this PR does not change the current Netlify production site.

GitHub Actions builds and checks all internal links, asset references, fragment targets, page landmarks and descriptions, and retains a downloadable site artifact. Never put credentials, private client material or raw source resumes in this repository. The current résumé PDF is intentionally excluded at the owner’s request. The original 2022 résumé already tracked in this repository is left untouched and is not linked from the new site.

## Admin work

The public site can be hosted independently of the future CMS. The next increment adds authenticated content editing and an explicit draft/publish boundary. The frontend in this PR does not claim to have working admin authentication or persistent dashboard saves.

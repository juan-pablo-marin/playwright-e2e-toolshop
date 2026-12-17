# Playwright E2E · Toolshop

[![E2E tests](https://github.com/juan-pablo-marin/playwright-e2e-toolshop/actions/workflows/e2e.yml/badge.svg)](https://github.com/juan-pablo-marin/playwright-e2e-toolshop/actions/workflows/e2e.yml)
[![Test report](https://img.shields.io/badge/report-GitHub%20Pages-2ea44f?logo=playwright)](https://juan-pablo-marin.github.io/playwright-e2e-toolshop/)

UI and API test automation with **Playwright + TypeScript** against
[Toolshop](https://practicesoftwaretesting.com), a public demo e-commerce app built for test automation practice.

- **UI tests** written as **BDD scenarios in Gherkin** ([playwright-bdd](https://github.com/vitalets/playwright-bdd)), backed by the **Page Object Model**.
- **API tests** for products, authentication and carts, with **contract validation** using [Zod](https://zod.dev) schemas.
- **API-driven test data**: UI scenarios prepare carts through the API instead of clicking through the shop, so they stay fast and focused.
- Runs in **GitHub Actions** on every push, on pull requests and **daily**, on Chromium and Firefox. The HTML report, with traces, screenshots and videos for failures, is **[published to GitHub Pages](https://juan-pablo-marin.github.io/playwright-e2e-toolshop/)**.

## What is covered

| Area | Type | Scenarios |
|---|---|---|
| Catalog | UI | Search (cross-checked against the API), no-results message, sort by price ascending/descending, filter by category |
| Cart | UI | Add products with quantity (badge and line total), remove the last product |
| Checkout | UI | Full guest checkout: cart total, billing address, cash on delivery, invoice number |
| Login | UI | Valid customer sign-in (local only, see design notes), rejected unknown credentials |
| Products | API | Pagination contract, next page, search, sort, category filter, get by id, 404, response time budget |
| Auth | API | Token issue (JWT), `/users/me`, 401 for unknown credentials, missing token and tampered token |
| Carts | API | Create, add, accumulate quantity, remove, the "one Thor Hammer per cart" business rule, 404 |

## How it works

```mermaid
flowchart LR
  F[features/*.feature<br/>Gherkin] -->|bddgen| G[.features-gen<br/>Playwright specs]
  S[src/steps] --> G
  G --> P[src/pages<br/>Page Objects]
  G --> C[src/api<br/>ToolshopClient + Zod]
  A[tests/api] --> C
  P --> UI[practicesoftwaretesting.com]
  C --> API[api.practicesoftwaretesting.com]
```

```
features/            Gherkin scenarios (UI)
src/
  api/               Typed API client and Zod response schemas
  pages/             Page Objects (catalog, product, checkout, login)
  steps/             Step definitions
  fixtures.ts        Playwright fixtures shared by the steps
  test-data.ts       Demo accounts and guest data
tests/api/           API test suite
playwright.config.ts Projects: api, chromium, firefox
```

## Run it locally

Requires Node.js 20 or later.

```bash
npm ci
npx playwright install chromium firefox

npm test                # everything: API + UI on Chromium and Firefox
npm run test:api        # API only
npm run test:ui         # UI only
npx playwright test --grep @smoke   # smoke subset
npm run report          # open the last HTML report
```

| Variable | Default | Purpose |
|---|---|---|
| `BASE_URL` | `https://practicesoftwaretesting.com` | Web app under test |
| `API_URL` | `https://api.practicesoftwaretesting.com` | API under test |
| `TOOLSHOP_EMAIL` / `TOOLSHOP_PASSWORD` | Toolshop's published demo customer | Account for the sign-in tests |
| `PW_CHANNEL` | unset | Use an installed browser, e.g. `chrome` |

Toolshop also publishes a [version with deliberate bugs](https://with-bugs.practicesoftwaretesting.com).
Point `BASE_URL` and `API_URL` at it to watch the suite catch them.

## Design notes

- **Stable selectors**: the app exposes `data-test` attributes, so `testIdAttribute` is set to `data-test` and the tests use `getByTestId`.
- **No shared-state collisions**: every scenario builds its own cart, and negative login tests use an address that does not exist, so repeated runs never lock out the shared demo accounts.
- **Polite to a public demo**: two workers and up to two retries in CI, no load testing.
- **Fixed locale** (`en-US`) so the app does not switch language with the machine running the tests.
- **Bot protection is respected, not bypassed**: from CI data centers the live demo shows a Cloudflare
  human check on the account page. The UI sign-in scenario is tagged `@bot-protected` and runs locally only;
  sign-in stays covered in CI by the API suite.

## License

[MIT](LICENSE)

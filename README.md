# Playwright QA Showcase

[![Playwright tests](https://github.com/RobBrowning/playwright-qa-showcase/actions/workflows/playwright.yml/badge.svg)](https://github.com/RobBrowning/playwright-qa-showcase/actions/workflows/playwright.yml)
[![Claude PR Review](https://github.com/RobBrowning/playwright-qa-showcase/actions/workflows/claude-review.yml/badge.svg)](https://github.com/RobBrowning/playwright-qa-showcase/actions/workflows/claude-review.yml)

A small, deliberately well-structured test automation project built with **Playwright + TypeScript**, run against two public demo apps:

| Target | Type | What it covers |
|---|---|---|
| [SauceDemo](https://www.saucedemo.com) | Web UI | Login rules, inventory sorting, cart state, end-to-end checkout |
| [Restful-Booker](https://restful-booker.herokuapp.com/apidoc/index.html) | REST API | CRUD, filtering, auth enforcement, documented API quirks |

**Twin repo:** [cypress-qa-showcase](https://github.com/RobBrowning/cypress-qa-showcase) runs the same tests, with the same titles, in Cypress.

It exists to show how I approach automation as a QA lead: **fewer, clearer tests that each earn their place**, with the reasoning written down.

## What to look at

- **[`.claude/agents/`](.claude/agents) and [`specs/`](specs)**: Playwright Test Agents (planner, generator, healer) wired into Claude Code. The planner wrote [`specs/product-detail.md`](specs/product-detail.md), the generator turned it into tests, and every agent change goes through PR review. Findings, including where the healer stopped rather than change a business assertion, are in [ADR 0003](docs/adr/0003-playwright-test-agents.md).
- **[`docs/test-strategy.md`](docs/test-strategy.md)**: scope, risk-based selection, what is deliberately *not* automated and why.
- **[`src/`](src)**: page objects, a typed API client and custom fixtures, so specs read as behaviour rather than plumbing.
- **[`tests/`](tests)**: UI and API specs. `@smoke` tags mark the fast, high-value subset.
- **[`.github/workflows/playwright.yml`](.github/workflows/playwright.yml)**: typecheck gate, then a parallel matrix (desktop, mobile, API), reports uploaded as artifacts, scheduled weekday run.
- **[AI PR review](#ai-pr-review)**: every PR gets an automatic QA review from Claude, tuned to this repo's rules, including a check on Playwright Test Agent changes.
- **[`docs/adr/`](docs/adr)**: lightweight Architecture Decision Records.
- **[`CLAUDE.md`](CLAUDE.md)**: how this repo is set up for AI-assisted development with Claude Code.

## AI PR review

Every pull request gets an automatic first-pass review from Claude, using the official [Claude GitHub Action](https://github.com/anthropics/claude-code-action). It reads the PR's acceptance criteria first, then checks the tests against this repo's own rules, and posts an AC to test coverage table plus inline comments marked Blocker, Major or Minor.

**What it checks** (rules in [`.github/claude-review-prompt.md`](.github/claude-review-prompt.md)):

- Every acceptance criterion has a test.
- No `waitForTimeout`, no weakened assertions, no `test.only`, no unexplained skips.
- **Playwright Test Agent changes:** the healer may fix locators and timing, but any agent change to an expected value, an assertion or a skip is a Blocker ([ADR 0003](docs/adr/0003-playwright-test-agents.md)).
- The conventions in [`CLAUDE.md`](CLAUDE.md): `getByTestId`/`getByRole` locators, fixtures, `@smoke` tags, titles that match the Cypress twin.
- **Generator output is consolidated before review:** a leftover `// TODO(page-object)`, a locator duplicated from a page object or an `@playwright/test` import in a spec is a Blocker ([ADR 0006](docs/adr/0006-agent-output-follows-house-conventions.md)).

**Guardrails:** comments only. The workflow token is read-only and Claude can only read the repo and post comments, so it can't push, approve or merge. Its findings are inline threads, and the ruleset requires every thread resolved before merge, so a Blocker can't be merged unnoticed. Decisions: [ADR 0004](docs/adr/0004-ai-pr-reviewer.md), [ADR 0006](docs/adr/0006-agent-output-follows-house-conventions.md).

**Evidence:** the same reviewer was tested in the twin repo on [PR #10](https://github.com/RobBrowning/cypress-qa-showcase/pull/10) with four seeded defects. It caught all four and three real issues nobody seeded, with no false positives. Anthropic's generic code-review plugin missed the acceptance criterion with no test.

Need a second opinion on a PR? Mention `@claude` in a comment.

## Quick start

```bash
git clone https://github.com/RobBrowning/playwright-qa-showcase.git
cd playwright-qa-showcase
nvm use               # Node 22
npm ci
npx playwright install chromium
npx playwright test --ui   # interactive UI mode: pick, watch and debug tests
```

Headless runs:

```bash
npm test              # everything
npm run test:smoke    # @smoke subset only
npm run test:web      # desktop web UI project only
npm run test:api      # API project only
npm run test:a11y     # axe accessibility gate (desktop web)
npm run test:visual   # visual comparison, in Docker (ADR 0008)
npm run test:visual:update  # regenerate baselines, in Docker
npm run report        # open the last HTML report
```

Base URLs default to the public demo apps. Override with `UI_BASE_URL` / `API_BASE_URL` (see `.env.example`).

## Project layout

```
src/
  pages/      Page Object Model for SauceDemo
  api/        Typed Restful-Booker client, test data builder and response contracts (JSON Schema)
  fixtures/   Custom Playwright fixtures (pages, logged-in state, API client)
  data/       Public demo accounts and customer data
tests/
  ui/         Login, inventory, checkout
  api/        Booking lifecycle, response contracts and the contract gate
docs/
  test-strategy.md
  adr/
  new-repo-setup-guide.md
.github/
  workflows/   CI (playwright.yml), AI PR review (claude-review.yml), @claude (claude.yml)
  claude-review-prompt.md   Rules the AI reviewer checks
  pull_request_template.md
```

## Conventions

- Locators use `data-test` attributes (`getByTestId`) or accessible roles, never brittle CSS chains.
- One behaviour per test. Long journeys use `test.step` so reports read like a test case.
- Test data is generated per run, so API tests never depend on shared state.
- Known third-party quirks are asserted *and* commented, so they are not mistaken for bugs.
- Every automated test should replace a named manual check. If it does not, it does not get written.

## Roadmap

- [x] MVP: UI + API suites, POM, fixtures, CI matrix
- [x] Playwright Test Agents: planner, generator and healer, with PR review of every agent change (ADR 0003)
- [x] AI PR reviewer: QA-focused Claude review on every PR, including agent changes (ADR 0004)
- [x] Generator follows house conventions: reuse page objects, consolidate before review, reviewer Blockers for leftovers (ADR 0006)
- [x] Ruleset on main to match the Cypress twin: required checks, resolved threads, squash only
- [x] Visual comparison: screenshot baselines for inventory, product detail and cart, made and checked in the official Playwright Docker image so the Mac and CI match, with a gate proving `visual_user` fails (ADR 0008)
- [x] Accessibility checks with axe-core: login, inventory and checkout, serious and critical only, same titles as the Cypress twin (ADR 0005)
- [x] Contract tests: JSON Schema validation of API responses, with gate tests proving the check can fail (ADR 0007)
- [ ] AI verifier: a locally run agent that independently re-checks failures before they are reported

## About

Built by [Rob Browning](https://github.com/RobBrowning), QA lead with 18+ years in testing, using Claude Code as a pair. Demo apps are owned by their respective authors and used here only as public practice targets.

# Test Strategy

## Purpose

Show a realistic, maintainable approach to automating a web app and an API, not to maximise test count.

**Guiding principle: less better, not more faster.** Every automated test must replace a named manual check. If nobody would check it by hand, it is not worth automating.

## Scope

### In scope

| Area | Why | Level |
|---|---|---|
| Login rules (valid, locked out, missing fields, wrong password, direct URL access) | Gatekeeper to everything, cheap to break | UI |
| Inventory sorting | Pure client logic, easy to regress, easy to assert | UI |
| Cart state (badge add/remove) | Shared state across pages | UI |
| Checkout journey + subtotal maths | Highest business value path | UI (E2E) |
| Accessibility of login, inventory and checkout | Legal and user risk, and cheap to check automatically for the serious cases | UI (axe) |
| Burger menu (open and close, All Items, About link, Logout, Reset App State) | Reached from every logged-in page; Logout ends the session and Reset clears shared cart state | UI |
| Look of inventory, product detail and cart (visual comparison) | Layout, image and styling regressions that functional tests cannot see; `visual_user` proves the check catches them | UI (screenshots, Docker, ADR 0008) |
| Booking CRUD + filtering | Core API contract | API |
| Auth enforcement on update | Security-relevant behaviour | API |
| Response shape of create, get, list and auth (contract) | Catches new, renamed, missing or retyped fields that value checks miss (ADR 0007) | API (JSON Schema) |

### Deliberately not automated (and why)

| Item | Reason |
|---|---|
| `problem_user`, `error_user` broken behaviours | They are seeded defects in the demo app. Automating them would produce permanently red tests that teach nothing. Better covered as exploratory charters. |
| `performance_glitch_user` | A timing demo, not a functional check. Belongs in a performance tool, not an E2E suite. |
| Every sort option x every browser | Sort is browser-independent logic. Desktop Chromium covers it; mobile runs only the `@smoke` subset. |
| Restful-Booker PATCH | Same auth and payload rules as PUT. Adds runtime, not confidence. |
| Cart state surviving a reload or direct URL on the product detail page (`specs/product-detail.md` 2.6) | No manual check replaces it. It exercises the demo app's client-side storage rather than a user journey, and cross-page cart state is already covered by scenarios 2.3 to 2.5. |
| Browser back from the product detail page (`specs/product-detail.md` 3.2) | Browser history behaviour, not product logic. The app's own navigation is covered by "Back to products" (scenario 3.1). |
| Moderate and minor axe findings | Reported by axe and attached to the test report, but not gated. Gating them on a third-party app would mean permanently red runs; they belong in a manual accessibility review. |
| Lenient product id parsing, for example `?id=01`, `?id=1.5`, `?id=1&id=2` (`specs/product-detail.md` 4.3) | A third-party parsing detail with no user-facing value. Asserting it would pin behaviour nobody checks by hand, and any change by the demo app would turn the suite red for no business reason. |
| Keyboard focus order inside the burger menu (`specs/burger-menu.md` 1.3) | No manual check replaces it. Nobody checks a third-party menu's Tab order by hand, and focus differs between opening by mouse (close button) and by keyboard (All Items), so an assertion would pin incidental behaviour. Serious keyboard and focus problems belong to the axe gate and a manual accessibility review. |

### Tests with no Cypress twin

| Test | Reason |
|---|---|
| `a11y-gate.spec.ts` (2 tests) | Proves the accessibility gate's own rules (moderate findings never fail it, a known issue skips only its own rule) on small local pages. Added here first, in PR #10, after the AI reviewer flagged those rules as untested. The Cypress twin's `checkA11ySerious()` would benefit from the same two checks. |
| `booking-contract.spec.ts` (5 tests) and `contract-gate.spec.ts` (6 tests) | Contract tests were added here first (ADR 0007). The schemas in `src/api/schemas.ts` are plain JSON Schema, so the Cypress twin could reuse them with Ajv and the same test titles to close the gap. |
| `visual.spec.ts` (3 tests and a gate) | Visual comparison was added here first (ADR 0008). Cypress has no built-in screenshot comparison, so a twin would need a plugin and its own Docker baselines. |
| `burger-menu.spec.ts` | The Cypress twin has no burger menu tests yet. Planned and generated here first with the Playwright Test Agents (issue #13, the first run under ADR 0006). The Cypress twin would need the same scenarios, with the same titles, to close the gap. |

## Test selection

Two questions drive what runs where:

1. **What changed, and what can it break?** (blast radius)
2. **How well-established is existing coverage there?** (baseline confidence)

High blast radius + low baseline confidence = automate and run on every push. Low + high = leave for scheduled or exploratory runs.

## Levels and tags

- `@smoke`: fast, high-value checks. Run on the mobile project and suitable as a deploy gate.
- Untagged: full regression, desktop + API, on every push and a weekday schedule.

## Test classification

Fixed when a test is written, so the suite stays legible as it grows:

| Class | Meaning | Examples here |
|---|---|---|
| Structural | Stable regardless of data | Login errors, sorting, accessibility |
| State-specific | Depends on account or session state | Locked-out user, cart badge |
| Data-generated | Creates its own data per run | All API tests except the contract gate, which uses fixed local data |

## Accessibility gate

- `@axe-core/playwright` (4.14.0, same axe-core as the Cypress twin) runs on the login, inventory and checkout pages (ADR 0005).
- The gate fails on **serious** and **critical** violations only. The full axe result is attached to each test's report.
- A known SauceDemo issue that would fail the gate is recorded below by axe rule ID and passed to `scanSeriousViolations()` for that page only. It is never handled by turning the check off.

| Page | Axe rule ID | Impact | Note |
|---|---|---|---|
| (none yet) | | | |

## Environments and data

- Public demo apps only. No credentials beyond those the apps publish themselves.
- API data is unique per run (timestamp suffix), so tests are parallel-safe.

## Reporting

- HTML report + traces, screenshots and video retained on failure.
- CI uploads one report per project as an artifact; GitHub annotations surface failures inline on PRs.

## Risks and known limitations

- Third-party demo apps can change or go down. The weekday scheduled run exists to detect that drift early; a failure there is triaged as "app changed" vs "test wrong" before anything else.
- Restful-Booker resets its data periodically, so tests never rely on pre-existing bookings.

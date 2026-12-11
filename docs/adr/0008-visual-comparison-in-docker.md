# ADR 0008: Visual comparison in the official Playwright Docker image

- **Status:** Accepted
- **Date:** 2026-12-11
- **Issue:** #18

## Context

SauceDemo's `visual_user` shows deliberate visual defects: the first product has the wrong image, the cart icon and some buttons are out of place, and prices change on every load. The functional suite cannot see any of this. The README roadmap has "Visual comparison for `visual_user` behaviour" as an open item.

Screenshot baselines depend on the machine that renders them. Fonts, anti-aliasing and the CPU architecture all change pixels, so a baseline made on a Mac fails on the Linux CI runners and the other way round. Keeping one set of baselines per platform doubles the files and still never proves the Mac and CI agree.

## Decision

- Visual specs live in `tests/visual/` and run in their own `visual` project, which only exists when `PW_VISUAL` is set. A plain `npm test` on a Mac never compares against baselines rendered on Linux.
- Locally they run only through `scripts/visual-docker.sh` (`npm run test:visual`, and `npm run test:visual:update` to make baselines), inside `mcr.microsoft.com/playwright:v<version>-noble`.
- The image tag is read from the exact `@playwright/test` version pinned in `package.json`, so the browser in the image is always the one the tests expect. The script refuses a version range.
- The container runs as `linux/amd64` to match the GitHub Actions runners. On Apple Silicon this needs Docker Desktop's Rosetta emulation: under QEMU, Chromium's GPU process fails to start and the browser exits. Baselines are never made as `linux/arm64`, because those pixels would not match CI.
- CI runs the `visual` job inside the same image, with a step that fails if the workflow's image tag and the pinned version differ. CI passing against baselines made on a Mac is the proof that the two render the same pixels.
- Baselines are made for `standard_user` on inventory, product detail and cart. The footer copyright is masked because it carries the year. Default comparison settings: no pixel tolerance.
- A gate test proves the comparison can fail: `visual_user`'s inventory page must not match the `standard_user` baseline, and must fail on pixels or page size rather than anything else. It is skipped while baselines are updated and fails if the baseline is missing, so it can never write `visual_user`'s page as a baseline. The spec runs in serial mode so the gate comes after the baseline check.

## Consequences

- One set of baselines (`*-visual-linux.png`) serves the Mac and CI. A `*-darwin.png` file in a PR means a baseline was made outside Docker.
- Running visual specs locally needs Docker, the image (about 2 GB on first pull) and, on Apple Silicon, Rosetta. Emulated runs are slower than native ones.
- When SauceDemo changes its look, the weekday scheduled run turns red. That is drift to triage like any third-party change: update the baselines in a PR that says what changed on the page, never loosen the comparison to get green.
- Upgrading Playwright changes the image and can change rendering, so a Playwright upgrade PR also regenerates the baselines.
- The Cypress twin has no visual comparison (recorded in `docs/test-strategy.md`).

import { existsSync } from 'node:fs';
import { test, expect } from '../../src/fixtures/test';
import { DEMO_PASSWORD, users } from '../../src/data/users';

/**
 * Visual comparison of the logged-in pages (issue #18, ADR 0008). Runs only
 * inside the official Playwright image: `npm run test:visual`. Baselines are
 * made with `npm run test:visual:update` and live in visual.spec.ts-snapshots/.
 * No Cypress twin: see "Tests with no Cypress twin" in docs/test-strategy.md.
 *
 * Manual check replaced: eyeballing the inventory, product detail and cart
 * pages after a release for layout, image and styling regressions that the
 * functional tests cannot see.
 */

const BACKPACK = { id: 4, name: 'Sauce Labs Backpack' };

// Serial, so the inventory baseline is checked before the gate compares against it.
test.describe.configure({ mode: 'serial' });

test.describe('Visual comparison', () => {
  test('inventory page matches its baseline', async ({ loggedIn, footer, page }) => {
    await loggedIn.expectLoaded();
    await expect(page).toHaveScreenshot('inventory.png', { fullPage: true, mask: [footer.copyright] });
  });

  test('product detail page matches its baseline', async ({ loggedIn, productDetailPage, footer, page }) => {
    await loggedIn.expectLoaded();
    await productDetailPage.goto(BACKPACK.id);
    await expect(page).toHaveScreenshot('product-detail.png', { fullPage: true, mask: [footer.copyright] });
  });

  test('cart page matches its baseline', async ({ loggedIn, cartPage, footer, page }) => {
    await loggedIn.addToCart(BACKPACK.name);
    await loggedIn.openCart();
    await cartPage.expectLoaded();
    await expect(cartPage.itemNames).toHaveText([BACKPACK.name]);
    await expect(page).toHaveScreenshot('cart.png', { fullPage: true, mask: [footer.copyright] });
  });

  test('gate: visual_user does not match the inventory baseline', async (
    { loginPage, inventoryPage, footer, page },
    testInfo,
  ) => {
    // While baselines are being updated this would overwrite the standard_user
    // inventory baseline with visual_user's page, so it never runs then.
    test.skip(
      testInfo.config.updateSnapshots === 'all' || testInfo.config.updateSnapshots === 'changed',
      'Gate is skipped while baselines are being updated',
    );

    // Without a baseline, toHaveScreenshot would write visual_user's page as one.
    const baseline = testInfo.snapshotPath('inventory.png', { kind: 'screenshot' });
    expect(existsSync(baseline), `standard_user inventory baseline missing: ${baseline}`).toBe(true);

    await loginPage.goto();
    await loginPage.login(users.visual, DEMO_PASSWORD);
    await inventoryPage.expectLoaded();

    // visual_user's seeded differences: the first product shows the wrong image,
    // the cart icon and some buttons are out of place, and prices change on every load.
    // The comparison must fail on pixels or page size, not on anything else.
    await expect(
      expect(page).toHaveScreenshot('inventory.png', {
        fullPage: true,
        mask: [footer.copyright],
        timeout: 10_000,
      }),
    ).rejects.toThrow(/pixels \(ratio [\d.]+ of all image pixels\) are different|Expected an image \d+px by \d+px/);
  });
});

import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { MenuPage } from '../pages/MenuPage';
import { Footer } from '../pages/Footer';
import { BookingClient } from '../api/BookingClient';
import { DEMO_PASSWORD, users } from '../data/users';

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  productDetailPage: ProductDetailPage;
  menu: MenuPage;
  footer: Footer;
  /** Inventory page with standard_user already logged in. */
  loggedIn: InventoryPage;
  bookings: BookingClient;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  menu: async ({ page }, use) => use(new MenuPage(page)),
  footer: async ({ page }, use) => use(new Footer(page)),
  loggedIn: async ({ loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(users.standard, DEMO_PASSWORD);
    await inventoryPage.expectLoaded();
    await use(inventoryPage);
  },
  bookings: async ({ request }, use) => use(new BookingClient(request)),
});

export { expect };

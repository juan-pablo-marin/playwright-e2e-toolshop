import { test as base, createBdd } from 'playwright-bdd';
import { ToolshopClient } from './api/toolshop-client';
import type { Product } from './api/schemas';
import { CatalogPage } from './pages/catalog.page';
import { CheckoutPage } from './pages/checkout.page';
import { LoginPage } from './pages/login.page';
import { ProductPage } from './pages/product.page';

/** State shared between the steps of one scenario. */
export type ScenarioContext = {
  product?: Product;
  quantity?: number;
};

type Fixtures = {
  api: ToolshopClient;
  catalog: CatalogPage;
  productPage: ProductPage;
  checkout: CheckoutPage;
  loginPage: LoginPage;
  ctx: ScenarioContext;
};

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => use(new ToolshopClient(request)),
  catalog: async ({ page }, use) => use(new CatalogPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  ctx: async ({}, use) => use({}),
});

export const { Given, When, Then } = createBdd(test);

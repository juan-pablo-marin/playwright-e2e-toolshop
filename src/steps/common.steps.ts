import { expect } from '@playwright/test';
import { Given, Then } from '../fixtures';

/** Prepares a cart through the API and hands it to the browser session. */
Given(
  'my cart already contains {int} units of {string}',
  async ({ api, page, ctx }, quantity: number, productName: string) => {
    ctx.product = await api.findProductByName(productName);
    ctx.quantity = quantity;
    const cartId = await api.createCart();
    await api.addToCart(cartId, ctx.product.id, quantity);

    // The web app keeps the cart id in sessionStorage; seed it before any page script runs.
    await page.addInitScript(
      ({ id, count }) => {
        window.sessionStorage.setItem('cart_id', id);
        window.sessionStorage.setItem('cart_quantity', String(count));
      },
      { id: cartId, count: quantity },
    );
  },
);

Then('I see the message {string}', async ({ page }, message: string) => {
  await expect(page.getByText(message, { exact: true })).toBeVisible();
});

Then('I see the confirmation {string}', async ({ catalog }, message: string) => {
  await expect(catalog.toast).toContainText(message);
});

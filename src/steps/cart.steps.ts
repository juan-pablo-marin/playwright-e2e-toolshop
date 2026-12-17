import { expect } from '@playwright/test';
import { Given, Then, When } from '../fixtures';

Given('I open the product page of {string}', async ({ api, productPage, ctx }, name: string) => {
  ctx.product = await api.findProductByName(name);
  await productPage.goto(ctx.product.id);
});

When('I add {int} units to the cart', async ({ productPage, ctx }, quantity: number) => {
  ctx.quantity = quantity;
  await productPage.addToCart(quantity);
});

Then('the cart badge shows {int}', async ({ productPage }, quantity: number) => {
  await expect(productPage.cartQuantity).toHaveText(String(quantity));
});

Then(
  'the cart line for {string} costs {int} times the unit price',
  async ({ productPage, checkout, ctx }, name: string, quantity: number) => {
    const unitPrice = ctx.product!.price;
    await productPage.openCart();
    await expect(checkout.line(name)).toBeVisible();
    expect(await checkout.lineTotal(name)).toBeCloseTo(unitPrice * quantity, 2);
  },
);

When('I remove {string} from the cart', async ({ checkout }, name: string) => {
  await checkout.goto();
  await expect(checkout.line(name)).toBeVisible();
  await checkout.removeLine(name);
});

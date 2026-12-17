import { expect } from '@playwright/test';
import { Given, Then, When } from '../fixtures';
import { guest } from '../test-data';

Given('I am on the checkout page', async ({ checkout }) => {
  await checkout.goto();
  await expect(checkout.productTitles.first()).toBeVisible();
});

Then(
  'the cart total is {int} times the price of {string}',
  async ({ checkout, ctx }, quantity: number, name: string) => {
    expect(ctx.product?.name).toBe(name);
    await expect(checkout.cartTotal).toBeVisible();
    expect(await checkout.total()).toBeCloseTo(ctx.product!.price * quantity, 2);
  },
);

When('I continue to checkout as a guest', async ({ checkout }) => {
  await checkout.proceedFromCart();
  await checkout.continueAsGuest(guest.email, guest.firstName, guest.lastName);
});

When('I enter a billing address', async ({ checkout }) => {
  await checkout.fillBillingAddress(guest.address);
});

When('I pay with {string}', async ({ checkout }, method: string) => {
  await checkout.pay(method);
});

Then('I see the payment confirmation', async ({ checkout }) => {
  await expect(checkout.paymentSuccess).toContainText('Payment was successful');
});

When('I confirm the order', async ({ checkout }) => {
  await checkout.confirmOrder();
});

Then('I receive an invoice number', async ({ checkout }) => {
  await expect(checkout.orderConfirmation).toContainText(/INV-\d+/);
});

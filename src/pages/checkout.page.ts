import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

type Address = {
  country: string;
  postalCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
};

/** The four-step checkout wizard: cart, sign in, billing address, payment. */
export class CheckoutPage extends BasePage {
  readonly productTitles: Locator;
  readonly cartTotal: Locator;
  readonly paymentSuccess: Locator;
  readonly orderConfirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.productTitles = page.getByTestId('product-title');
    this.cartTotal = page.getByTestId('cart-total');
    this.paymentSuccess = page.getByTestId('payment-success-message');
    this.orderConfirmation = page.locator('#order-confirmation');
  }

  async goto(): Promise<void> {
    await this.page.goto('/checkout');
  }

  line(productName: string): Locator {
    return this.page.locator('tr', { has: this.page.getByTestId('product-title').filter({ hasText: productName }) });
  }

  async lineTotal(productName: string): Promise<number> {
    const text = await this.line(productName).getByTestId('line-price').textContent();
    return Number(text?.replace(/[^0-9.]/g, ''));
  }

  async total(): Promise<number> {
    return Number((await this.cartTotal.textContent())?.replace(/[^0-9.]/g, ''));
  }

  async removeLine(productName: string): Promise<void> {
    await this.line(productName).locator('a.btn-danger, button.btn-danger').click();
  }

  async proceedFromCart(): Promise<void> {
    await this.page.getByTestId('proceed-1').click();
  }

  async continueAsGuest(email: string, firstName: string, lastName: string): Promise<void> {
    await this.page.getByRole('tab', { name: /guest/i }).click();
    await this.page.getByTestId('guest-email').fill(email);
    await this.page.getByTestId('guest-first-name').fill(firstName);
    await this.page.getByTestId('guest-last-name').fill(lastName);
    await this.page.getByTestId('guest-submit').click();
    await this.page.getByTestId('proceed-2-guest').click();
  }

  async fillBillingAddress(address: Address): Promise<void> {
    await this.page.getByTestId('country').selectOption(address.country);
    await this.page.getByTestId('postal_code').fill(address.postalCode);
    await this.page.getByTestId('house_number').fill(address.houseNumber);
    await this.page.getByTestId('street').fill(address.street);
    await this.page.getByTestId('city').fill(address.city);
    await this.page.getByTestId('state').fill(address.state);
    await this.page.getByTestId('proceed-3').click();
  }

  async pay(method: string): Promise<void> {
    await this.page.getByTestId('payment-method').selectOption({ label: method });
    await this.page.getByTestId('finish').click();
  }

  async confirmOrder(): Promise<void> {
    await this.page.getByTestId('finish').click();
  }
}

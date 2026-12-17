import type { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  readonly cartQuantity: Locator;
  readonly userMenu: Locator;
  readonly toast: Locator;

  constructor(protected readonly page: Page) {
    this.cartQuantity = page.getByTestId('cart-quantity');
    this.userMenu = page.getByTestId('nav-menu');
    this.toast = page.getByRole('alert');
  }

  async openCart(): Promise<void> {
    await this.page.getByTestId('nav-cart').click();
  }
}

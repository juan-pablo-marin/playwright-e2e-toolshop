import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  readonly error: Locator;
  readonly pageTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.error = page.getByTestId('login-error');
    this.pageTitle = page.getByTestId('page-title');
  }

  async goto(): Promise<void> {
    await this.page.goto('/auth/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.page.getByTestId('email').fill(email);
    await this.page.getByTestId('password').fill(password);
    await this.page.getByTestId('login-submit').click();
  }
}

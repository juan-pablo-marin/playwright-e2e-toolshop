import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CatalogPage extends BasePage {
  readonly searchInput: Locator;
  readonly searchCompleted: Locator;
  readonly noResults: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly sort: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByTestId('search-query');
    this.searchCompleted = page.getByTestId('search_completed');
    this.noResults = page.getByTestId('no-results');
    this.productNames = page.getByTestId('product-name');
    this.productPrices = page.getByTestId('product-price');
    this.sort = page.getByTestId('sort');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.productNames.first().waitFor();
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.page.getByTestId('search-submit').click();
    await this.searchCompleted.waitFor();
  }

  async sortBy(option: string): Promise<void> {
    await this.sort.selectOption({ label: option });
  }

  async filterByCategory(category: string): Promise<void> {
    await this.page.getByRole('checkbox', { name: category, exact: true }).check();
  }

  async names(): Promise<string[]> {
    return (await this.productNames.allTextContents()).map((n) => n.trim());
  }

  async prices(): Promise<number[]> {
    return (await this.productPrices.allTextContents()).map((p) => Number(p.replace(/[^0-9.]/g, '')));
  }

  async openProduct(name: string): Promise<void> {
    await this.productNames.filter({ hasText: name }).first().click();
  }
}

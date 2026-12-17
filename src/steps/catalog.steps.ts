import { expect } from '@playwright/test';
import { Given, Then, When } from '../fixtures';

Given('I am on the catalog page', async ({ catalog }) => {
  await catalog.goto();
});

When('I search for {string}', async ({ catalog }, term: string) => {
  await catalog.search(term);
});

Then('every product shown contains {string} in its name', async ({ catalog }, term: string) => {
  const names = await catalog.names();
  expect(names.length, 'at least one product is listed').toBeGreaterThan(0);
  for (const name of names) {
    expect(name.toLowerCase()).toContain(term.toLowerCase());
  }
});

Then('the results match the API search for {string}', async ({ catalog, api }, term: string) => {
  const fromApi = (await api.searchProducts(term)).data.map((p) => p.name);
  expect(await catalog.names()).toEqual(fromApi);
});

When('I sort the catalog by {string}', async ({ catalog }, option: string) => {
  await catalog.sortBy(option);
});

Then('the product prices are sorted {word}', async ({ catalog }, order: string) => {
  const isSorted = (prices: number[]) =>
    prices.length > 1 &&
    prices.every((price, i) => i === 0 || (order === 'ascending' ? prices[i - 1] <= price : prices[i - 1] >= price));

  // The list re-renders asynchronously after the sort request, so poll until it settles.
  await expect.poll(async () => isSorted(await catalog.prices()), { message: `prices ${order}` }).toBe(true);
});

When('I filter by the {string} category', async ({ catalog }, category: string) => {
  await catalog.filterByCategory(category);
});

Then('every product shown belongs to the {string} category', async ({ catalog, api }, slug: string) => {
  const inCategory = new Set((await api.products({ by_category_slug: slug })).data.map((p) => p.name));
  expect(inCategory.size, `the API lists products for "${slug}"`).toBeGreaterThan(0);

  await expect
    .poll(async () => {
      const names = await catalog.names();
      return names.length > 0 && names.every((name) => inCategory.has(name));
    })
    .toBe(true);
});

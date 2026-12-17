import { expect, test } from '@playwright/test';
import { ToolshopClient } from '../../src/api/toolshop-client';
import { productPageSchema } from '../../src/api/schemas';

test.describe('Products API', { tag: '@api' }, () => {
  let api: ToolshopClient;
  test.beforeEach(({ request }) => {
    api = new ToolshopClient(request);
  });

  test('lists products with a valid paginated contract', { tag: '@smoke' }, async () => {
    const page = await api.products({ page: 1 });

    expect(page.current_page).toBe(1);
    expect(page.data.length).toBeGreaterThan(0);
    expect(page.data.length).toBeLessThanOrEqual(page.per_page);
    expect(page.last_page).toBe(Math.ceil(page.total / page.per_page));
  });

  test('returns a different set of products on the next page', async () => {
    const first = await api.products({ page: 1 });
    const second = await api.products({ page: 2 });
    const firstIds = new Set(first.data.map((p) => p.id));

    expect(second.current_page).toBe(2);
    expect(second.data.some((p) => firstIds.has(p.id))).toBe(false);
  });

  test('searches products by name', async () => {
    const result = await api.searchProducts('pliers');

    expect(result.total).toBeGreaterThan(0);
    for (const product of result.data) {
      expect(product.name.toLowerCase()).toContain('pliers');
    }
  });

  for (const [sort, direction] of [
    ['price,asc', 1],
    ['price,desc', -1],
  ] as const) {
    test(`sorts products by ${sort}`, async () => {
      const prices = (await api.products({ sort })).data.map((p) => p.price);
      const expected = [...prices].sort((a, b) => (a - b) * direction);
      expect(prices).toEqual(expected);
    });
  }

  test('filters products by category slug', async () => {
    const result = await api.products({ by_category_slug: 'hammer' });

    expect(result.data.length).toBeGreaterThan(0);
    for (const product of result.data) {
      expect(product.category.slug).toBe('hammer');
    }
  });

  test('gets a single product by id', async () => {
    const [listed] = (await api.products()).data;
    const product = await api.product(listed.id);

    expect(product).toMatchObject({ id: listed.id, name: listed.name, price: listed.price });
  });

  test('responds 404 for an unknown product id', async ({ request }) => {
    const response = await request.get('/products/01AAAAAAAAAAAAAAAAAAAAAAAA');
    expect(response.status()).toBe(404);
  });

  test('answers the catalog request within a 5 s budget', async ({ request }) => {
    const started = Date.now();
    const response = await request.get('/products');
    const elapsed = Date.now() - started;

    expect(response).toBeOK();
    productPageSchema.parse(await response.json());
    expect(elapsed, 'GET /products latency in ms').toBeLessThan(5_000);
  });
});

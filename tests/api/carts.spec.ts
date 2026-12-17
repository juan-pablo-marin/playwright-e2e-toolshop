import { expect, test } from '@playwright/test';
import { ToolshopClient } from '../../src/api/toolshop-client';

test.describe('Carts API', { tag: '@api' }, () => {
  let api: ToolshopClient;
  test.beforeEach(({ request }) => {
    api = new ToolshopClient(request);
  });

  test('creates an empty cart', { tag: '@smoke' }, async () => {
    const cartId = await api.createCart();
    const cart = await api.cart(cartId);

    expect(cart.id).toBe(cartId);
    expect(cart.cart_items).toEqual([]);
  });

  test('adds a product and keeps its quantity and price', async () => {
    const product = await api.findProductByName('Combination Pliers');
    const cartId = await api.createCart();

    await api.addToCart(cartId, product.id, 3);
    const cart = await api.cart(cartId);

    expect(cart.cart_items).toHaveLength(1);
    expect(cart.cart_items[0]).toMatchObject({
      quantity: 3,
      product: { id: product.id, name: product.name, price: product.price },
    });
  });

  test('adds up the quantity when the same product is added twice', async () => {
    const product = await api.findProductByName('Claw Hammer');
    const cartId = await api.createCart();

    await api.addToCart(cartId, product.id, 1);
    await api.addToCart(cartId, product.id, 2);

    const [item] = (await api.cart(cartId)).cart_items;
    expect(item.quantity).toBe(3);
  });

  test('removes a product from the cart', async () => {
    const product = await api.findProductByName('Thor Hammer');
    const cartId = await api.createCart();
    await api.addToCart(cartId, product.id, 1);

    const response = await api.removeFromCart(cartId, product.id);

    expect(response.status()).toBe(204);
    expect((await api.cart(cartId)).cart_items).toEqual([]);
  });

  test('enforces the business rule of one Thor Hammer per cart', async ({ request }) => {
    const thor = await api.findProductByName('Thor Hammer');
    const cartId = await api.createCart();
    await api.addToCart(cartId, thor.id, 1);

    const response = await request.post(`/carts/${cartId}`, { data: { product_id: thor.id, quantity: 1 } });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: 'You can only have one Thor Hammer in the cart.' });
    expect((await api.cart(cartId)).cart_items[0].quantity).toBe(1);
  });

  test('responds 404 for an unknown cart', async ({ request }) => {
    const response = await request.get('/carts/does-not-exist');
    expect(response.status()).toBe(404);
  });
});

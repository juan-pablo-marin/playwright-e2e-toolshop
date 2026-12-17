import { expect, test } from '@playwright/test';
import { ToolshopClient } from '../../src/api/toolshop-client';
import { customer, unknownUser } from '../../src/test-data';

test.describe('Authentication API', { tag: '@api' }, () => {
  let api: ToolshopClient;
  test.beforeEach(({ request }) => {
    api = new ToolshopClient(request);
  });

  test('issues a bearer token for valid credentials', { tag: '@smoke' }, async () => {
    const token = await api.token(customer.email, customer.password);
    expect(token.split('.'), 'token is a JWT').toHaveLength(3);
  });

  test('returns the signed-in user profile', async () => {
    const token = await api.token(customer.email, customer.password);
    const me = await api.me(token);

    expect(me.email).toBe(customer.email);
    expect(`${me.first_name} ${me.last_name}`).toBe(customer.fullName);
  });

  test('rejects unknown credentials with 401', async () => {
    const response = await api.login(unknownUser.email, unknownUser.password);

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'Unauthorized' });
  });

  test('rejects a request without a token with 401', async ({ request }) => {
    const response = await request.get('/users/me');
    expect(response.status()).toBe(401);
  });

  test('rejects a tampered token with 401', async ({ request }) => {
    const token = await api.token(customer.email, customer.password);
    const tampered = `${token.slice(0, -4)}AAAA`;
    const response = await request.get('/users/me', { headers: { Authorization: `Bearer ${tampered}` } });
    expect(response.status()).toBe(401);
  });
});

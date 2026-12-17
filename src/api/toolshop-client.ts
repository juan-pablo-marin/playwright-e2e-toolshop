import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import {
  cartSchema,
  productPageSchema,
  productSchema,
  tokenSchema,
  userSchema,
  type Cart,
  type Product,
  type ProductPage,
} from './schemas';

export const API_URL = process.env.API_URL ?? 'https://api.practicesoftwaretesting.com';

/**
 * Thin typed client over the Toolshop REST API.
 * Used by the API suite and by the UI steps to prepare test data quickly.
 */
export class ToolshopClient {
  constructor(private readonly request: APIRequestContext) {}

  private url(path: string): string {
    return `${API_URL}${path}`;
  }

  private async json<T>(response: APIResponse, parse: (data: unknown) => T): Promise<T> {
    expect(response, `${response.url()} should succeed`).toBeOK();
    return parse(await response.json());
  }

  async products(params: Record<string, string | number> = {}): Promise<ProductPage> {
    const response = await this.request.get(this.url('/products'), { params });
    return this.json(response, (d) => productPageSchema.parse(d));
  }

  async searchProducts(query: string): Promise<ProductPage> {
    const response = await this.request.get(this.url('/products/search'), { params: { q: query } });
    return this.json(response, (d) => productPageSchema.parse(d));
  }

  async product(id: string): Promise<Product> {
    const response = await this.request.get(this.url(`/products/${id}`));
    return this.json(response, (d) => productSchema.parse(d));
  }

  /** Returns the first in-stock, non-rental product whose name matches exactly. */
  async findProductByName(name: string): Promise<Product> {
    const page = await this.searchProducts(name);
    const product = page.data.find((p) => p.name === name && p.in_stock && !p.is_rental);
    if (!product) throw new Error(`No purchasable product named "${name}"`);
    return product;
  }

  login(email: string, password: string): Promise<APIResponse> {
    return this.request.post(this.url('/users/login'), { data: { email, password } });
  }

  async token(email: string, password: string): Promise<string> {
    const { access_token } = await this.json(await this.login(email, password), (d) => tokenSchema.parse(d));
    return access_token;
  }

  async me(token: string) {
    const response = await this.request.get(this.url('/users/me'), {
      headers: { Authorization: `Bearer ${token}` },
    });
    return this.json(response, (d) => userSchema.parse(d));
  }

  async createCart(): Promise<string> {
    const response = await this.request.post(this.url('/carts'));
    expect(response.status()).toBe(201);
    const { id } = (await response.json()) as { id: string };
    return id;
  }

  async addToCart(cartId: string, productId: string, quantity: number): Promise<void> {
    const response = await this.request.post(this.url(`/carts/${cartId}`), {
      data: { product_id: productId, quantity },
    });
    expect(response, 'add item to cart').toBeOK();
  }

  async cart(cartId: string): Promise<Cart> {
    const response = await this.request.get(this.url(`/carts/${cartId}`));
    return this.json(response, (d) => cartSchema.parse(d));
  }

  removeFromCart(cartId: string, productId: string): Promise<APIResponse> {
    return this.request.delete(this.url(`/carts/${cartId}/product/${productId}`));
  }
}

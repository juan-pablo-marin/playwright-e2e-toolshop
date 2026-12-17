import { z } from 'zod';

// Contract checks for the Toolshop REST API responses used by the tests.

const ulid = z.string().regex(/^[0-9A-Za-z]{26}$/, 'expected a 26-character ULID');

export const brandSchema = z.object({ id: ulid, name: z.string().min(1) });

export const categorySchema = z.object({
  id: ulid,
  name: z.string().min(1),
  // The search endpoint omits the slug, the list endpoint includes it.
  slug: z.string().min(1).optional(),
});

export const productSchema = z.object({
  id: ulid,
  name: z.string().min(1),
  description: z.string(),
  price: z.number().positive(),
  in_stock: z.boolean(),
  is_rental: z.boolean(),
  is_location_offer: z.boolean(),
  brand: brandSchema,
  category: categorySchema,
});

export const productPageSchema = z.object({
  current_page: z.number().int().positive(),
  last_page: z.number().int().positive(),
  per_page: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  data: z.array(productSchema),
});

export const tokenSchema = z.object({
  access_token: z.string().min(20),
  token_type: z.literal('bearer'),
  expires_in: z.number().int().positive(),
});

export const userSchema = z.object({
  id: ulid,
  first_name: z.string(),
  last_name: z.string(),
  email: z.email(),
});

export const cartSchema = z.object({
  id: z.string().min(1),
  cart_items: z.array(
    z.object({
      quantity: z.number().int().positive(),
      product: z.object({ id: ulid, name: z.string(), price: z.number() }),
    }),
  ),
});

export type Product = z.infer<typeof productSchema>;
export type ProductPage = z.infer<typeof productPageSchema>;
export type Cart = z.infer<typeof cartSchema>;

import { z } from 'zod';
import { productSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  products: {
    list: {
      method: 'GET' as const,
      path: '/api/products',
      input: z.object({
        search: z.string().optional(),
        limit: z.coerce.number().optional(),
        offset: z.coerce.number().optional(),
        sortBy: z.enum(['price', 'title']).optional(),
        sortOrder: z.enum(['asc', 'desc']).optional(),
      }).optional(),
      responses: {
        200: z.object({
          data: z.array(productSchema),
          total: z.number(),
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type Product = z.infer<typeof productSchema>;
export type ProductListResponse = z.infer<typeof api.products.list.responses[200]>;

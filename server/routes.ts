import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { productSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.products.list.path, async (req, res) => {
    try {
      // Parse query params
      // Express query params are strings, so we might need to coerce if not handled by Zod automatically in a specific way
      // But our schema in routes.ts used z.coerce.number() which helps if we passed it through validation.
      // Here we manually parse or assume they are strings/numbers.
      
      const search = req.query.search as string | undefined;
      const limit = Number(req.query.limit) || 10;
      const offset = Number(req.query.offset) || 0;
      const sortBy = req.query.sortBy as 'price' | 'title' | undefined;
      const sortOrder = req.query.sortOrder as 'asc' | 'desc' | undefined;

      // Fetch from external API
      // We fetch all to handle sorting and filtering consistently on our side
      // (Assuming dataset is small enough < 1000 items)
      const response = await fetch('https://api.escuelajs.co/api/v1/products');
      if (!response.ok) {
        throw new Error('Failed to fetch products from external API');
      }
      
      let products = await response.json();
      
      // Validate/Type check (optional but good)
      // products = z.array(productSchema).parse(products);

      // 1. Filter
      if (search) {
        const lowerSearch = search.toLowerCase();
        products = products.filter((p: any) => p.title.toLowerCase().includes(lowerSearch));
      }

      // 2. Sort
      if (sortBy) {
        products.sort((a: any, b: any) => {
          let valA = a[sortBy];
          let valB = b[sortBy];
          
          if (typeof valA === 'string') valA = valA.toLowerCase();
          if (typeof valB === 'string') valB = valB.toLowerCase();

          if (valA < valB) return sortOrder === 'desc' ? 1 : -1;
          if (valA > valB) return sortOrder === 'desc' ? -1 : 1;
          return 0;
        });
      }

      // 3. Paginate
      const total = products.length;
      const paginatedProducts = products.slice(offset, offset + limit);

      res.json({
        data: paginatedProducts,
        total: total
      });

    } catch (error) {
      console.error('Error in /api/products:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  });

  return httpServer;
}

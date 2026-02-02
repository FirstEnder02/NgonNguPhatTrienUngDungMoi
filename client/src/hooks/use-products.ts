import { useQuery } from "@tanstack/react-query";
import { api, type ProductListResponse } from "@shared/routes";

interface UseProductsParams {
  search?: string;
  limit?: number;
  offset?: number;
  sortBy?: 'price' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export function useProducts({
  search,
  limit = 10,
  offset = 0,
  sortBy,
  sortOrder
}: UseProductsParams) {
  // Construct the query key with all dependencies to trigger refetches
  const queryKey = [
    api.products.list.path,
    { search, limit, offset, sortBy, sortOrder }
  ];

  return useQuery({
    queryKey,
    queryFn: async () => {
      // Build query parameters string manually or using URLSearchParams
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (limit) params.append('limit', limit.toString());
      if (offset) params.append('offset', offset.toString());
      if (sortBy) params.append('sortBy', sortBy);
      if (sortOrder) params.append('sortOrder', sortOrder);

      const url = `${api.products.list.path}?${params.toString()}`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch products');
      
      // Parse with Zod schema from shared routes
      return api.products.list.responses[200].parse(await res.json());
    },
    // Keep previous data while fetching new pages for smoother transitions
    placeholderData: (previousData) => previousData,
  });
}

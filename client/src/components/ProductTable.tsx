import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import type { Product } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductTableProps {
  products: Product[];
  isLoading: boolean;
  sortBy?: 'price' | 'title';
  sortOrder?: 'asc' | 'desc';
  onSort: (field: 'price' | 'title') => void;
}

export function ProductTable({ 
  products, 
  isLoading, 
  sortBy, 
  sortOrder, 
  onSort 
}: ProductTableProps) {
  
  const getSortIcon = (field: 'price' | 'title') => {
    if (sortBy !== field) return <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground/50" />;
    return sortOrder === 'asc' 
      ? <ArrowUp className="ml-2 h-4 w-4 text-current" /> 
      : <ArrowDown className="ml-2 h-4 w-4 text-current" />;
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border/50 overflow-hidden shadow-sm bg-card">
        <div className="p-4 space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <Skeleton className="h-12 w-12 rounded-lg" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-border/50 p-12 text-center bg-card shadow-sm">
        <h3 className="text-lg font-semibold text-foreground">No products found</h3>
        <p className="text-muted-foreground mt-2">Try adjusting your search filters.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/50 overflow-hidden shadow-lg bg-card">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow>
            <TableHead className="w-[100px] py-4">Image</TableHead>
            <TableHead className="py-4">
              <Button 
                variant="ghost" 
                onClick={() => onSort('title')}
                className="hover:bg-transparent hover:text-primary p-0 font-semibold text-foreground"
              >
                Title
                {getSortIcon('title')}
              </Button>
            </TableHead>
            <TableHead className="py-4 text-right">
              <Button 
                variant="ghost" 
                onClick={() => onSort('price')}
                className="hover:bg-transparent hover:text-primary p-0 font-semibold text-foreground ml-auto"
              >
                Price
                {getSortIcon('price')}
              </Button>
            </TableHead>
            <TableHead className="py-4">Category</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id} className="product-table-row border-b-0 transition-colors">
              <TableCell className="py-3">
                <div className="h-12 w-12 rounded-lg overflow-hidden border border-border/20 shadow-sm bg-white">
                  <img
                    src={product.images[0]?.replace(/["\[\]]/g, '') || "https://placehold.co/100"}
                    alt={product.title}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      // Fallback for broken image URLs often returned by this API
                      (e.target as HTMLImageElement).src = "https://placehold.co/100?text=No+Img";
                    }}
                  />
                </div>
              </TableCell>
              <TableCell className="font-medium py-3 text-base">
                {product.title}
              </TableCell>
              <TableCell className="text-right py-3 font-mono font-medium">
                ${product.price.toFixed(2)}
              </TableCell>
              <TableCell className="py-3">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border/10">
                  {product.category?.name || 'Uncategorized'}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

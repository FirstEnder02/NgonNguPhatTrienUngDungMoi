import { useState } from "react";
import { useProducts } from "@/hooks/use-products";
import { ProductTable } from "@/components/ProductTable";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  LayoutGrid,
  RefreshCcw 
} from "lucide-react";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState<'price' | 'title'>('price');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Calculate offset based on page and limit
  const offset = (page - 1) * limit;

  const { data, isLoading, isError, refetch } = useProducts({
    search: search || undefined,
    limit,
    offset,
    sortBy,
    sortOrder,
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1); // Reset to first page on search
  };

  const handleLimitChange = (value: string) => {
    setLimit(Number(value));
    setPage(1); // Reset to first page on limit change
  };

  const handleSort = (field: 'price' | 'title') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  return (
    <div className="min-h-screen bg-neutral-50/50 pb-20">
      {/* Header Section */}
      <div className="bg-white border-b border-border sticky top-0 z-10 backdrop-blur-xl bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-black text-white rounded-xl flex items-center justify-center shadow-lg shadow-black/20">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                  Product Dashboard
                </h1>
                <p className="text-sm text-muted-foreground">
                  Manage your inventory and prices
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => refetch()}
                className="hidden md:flex"
              >
                <RefreshCcw className="h-3.5 w-3.5 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-border shadow-sm">
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={handleSearchChange}
              className="pl-9 h-11 bg-neutral-50 border-transparent hover:bg-neutral-100 focus:bg-white focus:border-primary/20 transition-all rounded-lg"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <span className="text-sm text-muted-foreground whitespace-nowrap hidden sm:inline-block">
              Rows per page:
            </span>
            <Select value={limit.toString()} onValueChange={handleLimitChange}>
              <SelectTrigger className="w-full md:w-[130px] h-11 rounded-lg bg-neutral-50 border-transparent hover:bg-neutral-100 focus:ring-primary/10">
                <SelectValue placeholder="Items" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 items</SelectItem>
                <SelectItem value="10">10 items</SelectItem>
                <SelectItem value="20">20 items</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Error State */}
        {isError && (
          <div className="bg-red-50 text-red-900 border border-red-100 p-4 rounded-xl text-sm font-medium flex items-center justify-center">
            Something went wrong fetching the data. Please try again.
          </div>
        )}

        {/* Data Table */}
        <ProductTable
          products={data?.data || []}
          isLoading={isLoading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
        />

        {/* Pagination */}
        {!isLoading && data && data.total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
            <div className="text-sm text-muted-foreground order-2 sm:order-1">
              Showing <span className="font-medium text-foreground">{offset + 1}</span> to{" "}
              <span className="font-medium text-foreground">
                {Math.min(offset + limit, data.total)}
              </span>{" "}
              of <span className="font-medium text-foreground">{data.total}</span> entries
            </div>

            <div className="flex items-center gap-2 order-1 sm:order-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="h-10 w-10 rounded-lg hover:border-primary/50"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  // Simple pagination logic to show a window of pages around current page could be added here
                  // For now, simple start or simplified view
                  let p = i + 1;
                  if (page > 3 && totalPages > 5) {
                    p = page - 2 + i;
                    // Clamp to max
                    if (p > totalPages) p = p - (p - totalPages); 
                  }
                  
                  // Ensure we don't go below 1
                  if (p < 1) return null;
                  if (p > totalPages) return null;

                  return (
                    <Button
                      key={p}
                      variant={page === p ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setPage(p)}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition-all
                        ${page === p 
                          ? 'bg-black text-white hover:bg-black/90 shadow-md' 
                          : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                      {p}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage((p) => (data.total > offset + limit ? p + 1 : p))}
                disabled={offset + limit >= data.total}
                className="h-10 w-10 rounded-lg hover:border-primary/50"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

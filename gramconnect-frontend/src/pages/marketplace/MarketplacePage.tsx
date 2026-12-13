import { useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, SlidersHorizontal, MapPin, X } from 'lucide-react'
import { marketplaceService } from '@/services/marketplaceService'
import { ProductCard } from '@/components/common/ProductCard'
import { ProductCardSkeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { debounce } from '@/lib/utils'

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filterOpen, setFilterOpen] = useState(false)

  const search = searchParams.get('search') ?? ''
  const category = searchParams.get('category') ?? ''
  const village = searchParams.get('village') ?? ''
  const sortBy = searchParams.get('sort') ?? ''
  const page = Number(searchParams.get('page') ?? 0)

  const updateFilter = (key: string, value: string) => {
    const p = new URLSearchParams(searchParams)
    if (value) p.set(key, value)
    else p.delete(key)
    p.delete('page')
    setSearchParams(p)
  }

  const debouncedSearch = useCallback(
    debounce((val: string) => updateFilter('search', val), 300),
    [],
  )

  const { data: productsPage, isLoading, isError } = useQuery({
    queryKey: ['marketplace-products', search, category, village, sortBy, page],
    queryFn: () =>
      marketplaceService.getProducts({
        search: search || undefined,
        categoryName: category || undefined,
        villageName: village || undefined,
        sortBy: (sortBy as any) || undefined,
        page,
        size: 20,
      }),
  })

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: marketplaceService.getCategories,
  })

  const { data: villages } = useQuery({
    queryKey: ['villages'],
    queryFn: marketplaceService.getVillages,
  })

  const products = productsPage?.content ?? []
  const totalProducts = productsPage?.totalElements ?? 0

  const clearFilters = () => setSearchParams(new URLSearchParams())
  const hasFilters = !!(search || category || village)

  return (
    <div className="min-h-screen bg-ivory-100">
      {/* Header */}
      <div className="bg-forest-700 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">Village Marketplace</h1>
          <p className="text-forest-200 text-sm mb-6">
            {totalProducts > 0 ? `${totalProducts} products from local vendors` : 'Discover fresh local products'}
          </p>
          {/* Search */}
          <div className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" />
              <input
                defaultValue={search}
                onChange={(e) => debouncedSearch(e.target.value)}
                placeholder="Search products, vendors, villages..."
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white text-earth-800 placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-gold-400 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* Category filter */}
          <select
            value={category}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="input-base w-auto text-sm py-2 px-3"
          >
            <option value="">All Categories</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          {/* Village filter */}
          <select
            value={village}
            onChange={(e) => updateFilter('village', e.target.value)}
            className="input-base w-auto text-sm py-2 px-3"
          >
            <option value="">All Villages</option>
            {villages?.map((v) => (
              <option key={v.id} value={v.name}>{v.name}</option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="input-base w-auto text-sm py-2 px-3"
          >
            <option value="">Relevance</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest</option>
          </select>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted hover:text-red-500">
              <X className="h-4 w-4 mr-1" /> Clear filters
            </Button>
          )}

          {hasFilters && (
            <div className="flex flex-wrap gap-2">
              {search && <Badge variant="secondary">{search} <button onClick={() => updateFilter('search', '')} className="ml-1">×</button></Badge>}
              {category && <Badge variant="secondary">{category} <button onClick={() => updateFilter('category', '')} className="ml-1">×</button></Badge>}
              {village && (
                <Badge variant="secondary">
                  <MapPin className="h-3 w-3 mr-1" />{village}
                  <button onClick={() => updateFilter('village', '')} className="ml-1">×</button>
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Product grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 15 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : isError ? (
          <div className="text-center py-24">
            <h3 className="text-lg font-semibold text-earth-800 mb-2">Unable to load products</h3>
            <p className="text-muted text-sm mb-4">Please check that the backend server is running and try again.</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-sage-400" />
            </div>
            <h3 className="text-lg font-semibold text-earth-800 mb-2">No products found</h3>
            <p className="text-muted text-sm mb-4">Try adjusting your search or filters.</p>
            <Button variant="outline" onClick={clearFilters}>Clear all filters</Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {productsPage && productsPage.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => updateFilter('page', String(page - 1))}
                >
                  Previous
                </Button>
                <span className="flex items-center px-4 text-sm text-muted">
                  Page {page + 1} of {productsPage.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={productsPage.last}
                  onClick={() => updateFilter('page', String(page + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import ProductCard from '../components/ProductCard';
import { SearchIcon } from '../components/Icons';

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError('');
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        const query = params.toString() ? `?${params.toString()}` : '';
        const data = await apiRequest(`/products${query}`);
        if (active) setProducts(data.products || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to fetch catalog.');
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search]);

  const categories = useMemo(() => {
    const set = new Set(['All']);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E7E5E4] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
            Store Catalog
          </p>
          <h1 className="font-editorial mt-1 text-3xl text-[#18181B] sm:text-4xl">
            All Objects
          </h1>
        </div>

        <div className="relative w-full md:w-80">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, material, category..."
            className="w-full rounded-lg border border-[#E7E5E4] bg-white py-2 pl-10 pr-3 text-sm text-[#18181B] placeholder:text-[#A8A29E] focus:border-[#C2410C] focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-[#18181B] text-white'
                  : 'border border-[#E7E5E4] bg-white text-[#57534E] hover:border-[#D6D3D1] hover:text-[#18181B]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-[#B91C1C]/20 bg-[#B91C1C]/5 p-4 text-sm text-[#B91C1C]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-xl border border-[#E7E5E4] bg-white"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-12 rounded-xl border border-[#E7E5E4] bg-white p-10 text-center">
          <p className="text-base font-medium text-[#18181B]">No matching products found</p>
          <p className="mt-1 text-sm text-[#57534E]">
            Try clearing your search or switching back to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
            }}
            className="mt-4 rounded-lg border border-[#E7E5E4] px-4 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#FAF9F6]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

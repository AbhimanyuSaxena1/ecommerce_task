import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import HeroBanner from '../components/HeroBanner';
import { ArrowRightIcon } from '../components/Icons';

const CATEGORIES = [
  { name: 'Kitchen', tag: 'Tableware & stoneware' },
  { name: 'Workspace', tag: 'Desk & lighting pieces' },
  { name: 'Carry', tag: 'Daily organizers & bags' },
  { name: 'Essentials', tag: 'Calm home staples' },
];

export default function HomePage() {
  const { addItem } = useCart();
  const { isAdmin } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedId, setAddedId] = useState('');

  useEffect(() => {
    let active = true;

    async function loadFeatured() {
      try {
        setLoading(true);
        setError('');
        const data = await apiRequest('/products');
        if (!active) return;

        const all = data.products || [];
        const featured = all.filter((item) => item.isFeatured);
        setProducts((featured.length > 0 ? featured : all).slice(0, 4));
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load featured pieces.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  const handleQuickAdd = (product) => {
    const added = addItem(product, 1);
    if (added) {
      setAddedId(product._id);
      setTimeout(() => {
        setAddedId((prev) => (prev === product._id ? '' : prev));
      }, 1400);
    }
  };

  return (
    <div className="w-full pb-10">
      <HeroBanner />

      {/* Category Strip */}
      <section className="w-full px-3 pt-6 sm:px-4 sm:pt-7">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group rounded-xl border border-[#E7E5E4] bg-white p-4 transition hover:border-[#C2410C]/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#18181B] group-hover:text-[#C2410C]">
                  {cat.name}
                </span>
                <ArrowRightIcon className="h-4 w-4 text-[#78716C] transition group-hover:translate-x-0.5 group-hover:text-[#C2410C]" />
              </div>
              <p className="mt-1 text-xs text-[#57534E]">{cat.tag}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="w-full px-3 pt-8 sm:px-4">
        <div className="flex items-end justify-between gap-4 border-b border-[#E7E5E4] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
              Curated Selection
            </p>
            <h2 className="font-editorial mt-1 text-2xl text-[#18181B] sm:text-3xl">
              Featured in the Studio
            </h2>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#18181B] hover:text-[#C2410C]"
          >
            <span>View all</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-[#B91C1C]/20 bg-[#B91C1C]/5 p-4 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className="h-80 animate-pulse rounded-2xl border border-[#E7E5E4] bg-white"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#E7E5E4] bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#18181B]">
              No products available yet.
            </p>
            <p className="mt-1 text-xs text-[#57534E]">
              Run the database seed script or add products from Admin Studio.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => {
              const outOfStock = Number(product.stock) <= 0;
              const justAdded = addedId === product._id;

              return (
                <article
                  key={product._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E7E5E4] bg-white transition hover:border-[#D6D3D1]"
                >
                  <Link
                    to={`/product/${product._id}`}
                    className="block aspect-[4/3] w-full overflow-hidden bg-[#F5F5F4]"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                          {product.category || 'Essentials'}
                        </span>
                        {outOfStock ? (
                          <span className="text-[11px] font-semibold text-[#B91C1C]">
                            Sold out
                          </span>
                        ) : (
                          <span className="tabular-nums text-[11px] text-[#57534E]">
                            {product.stock} in stock
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/product/${product._id}`}
                        className="mt-1.5 block text-base font-semibold text-[#18181B] hover:text-[#C2410C]"
                      >
                        {product.name}
                      </Link>

                      <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F5F5F4] pt-3">
                      <span className="tabular-nums text-base font-bold text-[#18181B]">
                        ₹{Number(product.price).toLocaleString('en-IN')}
                      </span>

                      {!isAdmin && (
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => handleQuickAdd(product)}
                          className="rounded-lg bg-[#C2410C] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {justAdded ? 'Added' : outOfStock ? 'Unavailable' : 'Add to bag'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
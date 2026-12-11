import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isAdmin } = useAuth();
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (outOfStock) return;
    const ok = addItem(product, 1);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1200);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E7E5E4] bg-white transition hover:border-[#D6D3D1]">
      <Link
        to={`/product/${product._id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F5F4]"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-[#FAF9F6]/90 px-2.5 py-0.5 text-xs font-medium text-[#57534E] backdrop-blur-xs">
          {product.category}
        </span>
        {outOfStock && (
          <span className="absolute right-3 top-3 rounded-full bg-[#18181B]/85 px-2.5 py-0.5 text-xs font-medium text-white">
            Sold out
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <Link
              to={`/product/${product._id}`}
              className="text-base font-semibold leading-snug text-[#18181B] transition group-hover:text-[#C2410C]"
            >
              {product.name}
            </Link>
            <span className="tabular-nums shrink-0 text-sm font-semibold text-[#18181B]">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#57534E]">
            {product.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#F5F5F4] pt-3">
          <span className="tabular-nums text-xs text-[#78716C]">
            {outOfStock ? 'Unavailable' : `${product.stock} in stock`}
          </span>

          {!isAdmin && (
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleQuickAdd}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                outOfStock
                  ? 'cursor-not-allowed bg-[#F5F5F4] text-[#A8A29E]'
                  : added
                  ? 'bg-[#15803D] text-white'
                  : 'bg-[#FAF9F6] text-[#18181B] ring-1 ring-[#E7E5E4] hover:bg-[#C2410C] hover:text-white hover:ring-[#C2410C]'
              }`}
            >
              {outOfStock ? 'Out of stock' : added ? 'Added' : 'Add to bag'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
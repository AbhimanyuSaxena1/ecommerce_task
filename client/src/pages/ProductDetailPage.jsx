import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeftIcon } from '../components/Icons';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { isAdmin } = useAuth();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedBanner, setAddedBanner] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchProduct() {
      try {
        setLoading(true);
        setError('');
        const data = await apiRequest(`/products/${id}`);
        if (active) {
          setProduct(data.product);
          setQuantity(1);
        }
      } catch (err) {
        if (active) setError(err.message || 'Product not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProduct();
    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;
    const ok = addItem(product, quantity);
    if (ok) {
      setAddedBanner(true);
      setTimeout(() => setAddedBanner(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl border border-[#E7E5E4] bg-white" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-lg font-medium text-[#18181B]">{error || 'Product unavailable'}</p>
        <Link
          to="/shop"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#18181B] px-4 py-2 text-sm font-medium text-white"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to catalog
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#57534E] transition hover:text-[#18181B]"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to catalog
      </Link>

      <div className="mt-6 grid gap-8 rounded-2xl border border-[#E7E5E4] bg-white p-6 sm:p-10 md:grid-cols-12">
        <div className="md:col-span-6">
          <div className="aspect-square overflow-hidden rounded-xl bg-[#F5F5F4]">
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between md:col-span-6">
          <div>
            <span className="inline-block rounded-full bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-[#57534E] ring-1 ring-[#E7E5E4]">
              {product.category}
            </span>

            <h1 className="font-editorial mt-4 text-3xl leading-tight text-[#18181B] sm:text-4xl">
              {product.name}
            </h1>

            <p className="tabular-nums mt-3 text-2xl font-semibold text-[#18181B]">
              ₹{product.price.toLocaleString('en-IN')}
            </p>

            <p className="mt-5 text-sm leading-relaxed text-[#57534E]">
              {product.description}
            </p>

            <div className="mt-6 border-t border-[#E7E5E4] pt-5">
              <p className="tabular-nums text-sm text-[#57534E]">
                Availability:{' '}
                <span
                  className={`font-semibold ${
                    outOfStock ? 'text-[#B91C1C]' : 'text-[#15803D]'
                  }`}
                >
                  {outOfStock ? 'Out of stock' : `${product.stock} units ready to ship`}
                </span>
              </p>
            </div>
          </div>

          {!isAdmin && (
            <div className="mt-8 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-lg border border-[#E7E5E4] bg-[#FAF9F6]">
                  <button
                    type="button"
                    disabled={outOfStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 py-2 text-sm font-semibold text-[#18181B] disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="tabular-nums min-w-[2.5rem] text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={outOfStock || quantity >= product.stock}
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="px-3.5 py-2 text-sm font-semibold text-[#18181B] disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleAddToCart}
                  className="flex-1 rounded-lg bg-[#C2410C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:bg-[#D6D3D1]"
                >
                  {outOfStock ? 'Sold out' : 'Add to bag'}
                </button>
              </div>

              {addedBanner && (
                <div className="flex items-center justify-between rounded-lg border border-[#15803D]/25 bg-[#15803D]/5 px-4 py-2.5 text-xs font-medium text-[#15803D]">
                  <span>Added {quantity} item(s) to your bag.</span>
                  <Link to="/cart" className="underline">
                    View bag
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
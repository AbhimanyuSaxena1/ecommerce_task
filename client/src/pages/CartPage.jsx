import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeftIcon, TrashIcon } from '../components/Icons';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleProceed = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-[#E7E5E4] bg-white p-10">
          <h1 className="font-editorial text-3xl text-[#18181B]">Your bag is empty</h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Browse the catalog to add everyday stoneware, lighting, or workspace pieces.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C2410C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9A3412]"
          >
            Explore catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
            Review Selection
          </p>
          <h1 className="font-editorial mt-1 text-3xl text-[#18181B]">Shopping Bag</h1>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#18181B]"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Continue shopping
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center gap-4 rounded-xl border border-[#E7E5E4] bg-white p-4"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-20 w-20 shrink-0 rounded-lg bg-[#F5F5F4] object-cover"
              />

              <div className="min-w-0 flex-1">
                <Link
                  to={`/product/${item.productId}`}
                  className="line-clamp-1 text-base font-semibold text-[#18181B] hover:text-[#C2410C]"
                >
                  {item.name}
                </Link>
                <p className="tabular-nums mt-0.5 text-sm text-[#57534E]">
                  ₹{item.price.toLocaleString('en-IN')} each
                </p>

                <div className="mt-3 flex items-center gap-3">
                  <div className="inline-flex items-center rounded-lg border border-[#E7E5E4] bg-[#FAF9F6]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="px-2.5 py-1 text-xs font-semibold text-[#18181B]"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="tabular-nums min-w-[2rem] text-center text-xs font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.stock && item.quantity >= item.stock}
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="px-2.5 py-1 text-xs font-semibold text-[#18181B] disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#78716C] hover:text-[#B91C1C]"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>

              <div className="tabular-nums text-right text-sm font-semibold text-[#18181B]">
                ₹{(item.price * item.quantity).toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="rounded-xl border border-[#E7E5E4] bg-white p-6">
            <h2 className="font-editorial text-xl text-[#18181B]">Order Summary</h2>

            <div className="mt-4 space-y-2.5 border-b border-[#E7E5E4] pb-4 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#18181B]">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-[#57534E]">
                <span>Shipping</span>
                <span className="font-medium text-[#15803D]">Complimentary</span>
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-sm font-semibold text-[#18181B]">Total</span>
              <span className="tabular-nums text-xl font-bold text-[#18181B]">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            {isAdmin ? (
              <p className="mt-4 rounded-lg bg-[#FAF9F6] p-3 text-xs text-[#57534E]">
                Admin accounts cannot place customer orders. Sign in with a customer account to test checkout.
              </p>
            ) : (
              <button
                type="button"
                onClick={handleProceed}
                className="mt-6 w-full rounded-lg bg-[#C2410C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9A3412]"
              >
                {isAuthenticated ? 'Proceed to checkout' : 'Sign in to checkout'}
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
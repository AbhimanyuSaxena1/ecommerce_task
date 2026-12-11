import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeftIcon } from '../components/Icons';

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        items: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          quantity: item.quantity,
        })),
        shippingAddress: {
          fullName,
          phone,
          addressLine,
          city,
          postalCode,
        },
      };

      const res = await apiRequest('/orders', {
        method: 'POST',
        body: payload,
      });

      clearCart();
      navigate('/orders', {
        replace: true,
        state: { newOrderId: res.order?._id },
      });
    } catch (err) {
      setError(err.message || 'Could not place order. Please review your bag.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#18181B]"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to bag
      </Link>

      <h1 className="font-editorial mt-4 text-3xl text-[#18181B]">Shipping & Checkout</h1>

      {error && (
        <div className="mt-5 rounded-xl border border-[#B91C1C]/20 bg-[#B91C1C]/5 p-4 text-sm text-[#B91C1C]">
          {error}
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handlePlaceOrder}
          className="space-y-4 rounded-2xl border border-[#E7E5E4] bg-white p-6 sm:p-8 lg:col-span-7"
        >
          <h2 className="font-editorial text-xl text-[#18181B]">Delivery Details</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ship-name" className="block text-xs font-semibold text-[#18181B]">
                Recipient full name
              </label>
              <input
                id="ship-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ship-phone" className="block text-xs font-semibold text-[#18181B]">
                Phone number
              </label>
              <input
                id="ship-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ship-address" className="block text-xs font-semibold text-[#18181B]">
              Street address / Apartment
            </label>
            <input
              id="ship-address"
              type="text"
              required
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="42 Residency Road, Vijay Nagar"
              className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#C2410C] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ship-city" className="block text-xs font-semibold text-[#18181B]">
                City
              </label>
              <input
                id="ship-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Indore"
                className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ship-pin" className="block text-xs font-semibold text-[#18181B]">
                Postal / PIN code
              </label>
              <input
                id="ship-pin"
                type="text"
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="452010"
                className="tabular-nums mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3.5 text-xs text-[#57534E]">
            Payment Method: <span className="font-semibold text-[#18181B]">Pay on Delivery / Studio Invoice</span>. Your order will be reviewed and confirmed by our studio team.
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#C2410C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#9A3412] disabled:opacity-60"
          >
            {submitting ? 'Placing order...' : `Confirm & place order (₹${subtotal.toLocaleString('en-IN')})`}
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E7E5E4] bg-white p-6">
            <h2 className="font-editorial text-xl text-[#18181B]">Items in Order</h2>

            <ul className="mt-4 divide-y divide-[#E7E5E4]">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-lg bg-[#F5F5F4] object-cover"
                    />
                    <div>
                      <p className="text-sm font-medium text-[#18181B]">{item.name}</p>
                      <p className="tabular-nums text-xs text-[#78716C]">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="tabular-nums text-sm font-semibold text-[#18181B]">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-baseline justify-between border-t border-[#E7E5E4] pt-4">
              <span className="text-sm font-semibold text-[#18181B]">Amount Due</span>
              <span className="tabular-nums text-xl font-bold text-[#18181B]">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
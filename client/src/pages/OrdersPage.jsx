import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { CheckCircleIcon } from '../components/Icons';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();
  const newOrderId = location.state?.newOrderId;

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      try {
        setLoading(true);
        const data = await apiRequest('/orders/my');
        if (active) setOrders(data.orders || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load orders.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="border-b border-[#E7E5E4] pb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
          Account History
        </p>
        <h1 className="font-editorial mt-1 text-3xl text-[#18181B]">My Orders</h1>
      </div>

      {newOrderId && (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-[#15803D]/25 bg-[#15803D]/5 p-4 text-sm text-[#15803D]">
          <CheckCircleIcon className="h-5 w-5 shrink-0" />
          <span>
            Order placed! Reference <strong className="tabular-nums">#{newOrderId.slice(-6).toUpperCase()}</strong> is awaiting studio confirmation.
          </span>
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-[#B91C1C]/20 bg-[#B91C1C]/5 p-4 text-sm text-[#B91C1C]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-2xl border border-[#E7E5E4] bg-white"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E7E5E4] bg-white p-10 text-center">
          <p className="text-base font-medium text-[#18181B]">No orders yet</p>
          <p className="mt-1 text-sm text-[#57534E]">
            Once you place an order, you can track its confirmation status here.
          </p>
          <Link
            to="/shop"
            className="mt-5 inline-block rounded-lg bg-[#C2410C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9A3412]"
          >
            Browse catalog
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map((order) => {
            const isConfirmed = order.status === 'Confirmed';
            return (
              <article
                key={order._id}
                className="rounded-2xl border border-[#E7E5E4] bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5E4] pb-4">
                  <div>
                    <p className="tabular-nums text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                      Order #{order._id.slice(-6).toUpperCase()}
                    </p>
                    <p className="mt-0.5 text-xs text-[#57534E]">
                      Placed on{' '}
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        isConfirmed
                          ? 'bg-[#15803D]/10 text-[#15803D]'
                          : 'bg-[#B45309]/10 text-[#B45309]'
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="tabular-nums text-base font-bold text-[#18181B]">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <ul className="mt-4 divide-y divide-[#F5F5F4]">
                  {order.items.map((item, index) => (
                    <li
                      key={`${order._id}-${index}`}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-10 w-10 rounded-md bg-[#F5F5F4] object-cover"
                          />
                        )}
                        <span className="font-medium text-[#18181B]">{item.name}</span>
                        <span className="tabular-nums text-xs text-[#78716C]">
                          × {item.quantity}
                        </span>
                      </div>
                      <span className="tabular-nums font-medium text-[#18181B]">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 rounded-lg bg-[#FAF9F6] px-4 py-2.5 text-xs text-[#57534E]">
                  Delivering to{' '}
                  <span className="font-medium text-[#18181B]">
                    {order.shippingAddress?.fullName}
                  </span>{' '}
                  — {order.shippingAddress?.addressLine}, {order.shippingAddress?.city}{' '}
                  {order.shippingAddress?.postalCode} ({order.shippingAddress?.phone})
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
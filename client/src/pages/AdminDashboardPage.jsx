import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { CheckCircleIcon, PlusIcon, TrashIcon } from '../components/Icons';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  stock: '',
  category: 'Essentials',
  image: '',
  isFeatured: false,
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('orders');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Product modal / inline editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const loadAdminData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [prodRes, ordRes] = await Promise.all([
        apiRequest('/products'),
        apiRequest('/orders'),
      ]);
      setProducts(prodRes.products || []);
      setOrders(ordRes.orders || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin studio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEditForm = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      category: product.category || 'Essentials',
      image: product.image,
      isFeatured: Boolean(product.isFeatured),
    });
    setEditorOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    setError('');

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      };

      if (editingId) {
        const res = await apiRequest(`/products/${editingId}`, {
          method: 'PUT',
          body: payload,
        });
        setProducts((prev) =>
          prev.map((p) => (p._id === editingId ? res.product : p))
        );
        showToast('Product updated.');
      } else {
        const res = await apiRequest('/products', {
          method: 'POST',
          body: payload,
        });
        setProducts((prev) => [res.product, ...prev]);
        showToast('Product added to catalog.');
      }

      setEditorOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.message || 'Could not save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (!window.confirm(`Delete "${productName}" permanently?`)) return;
    try {
      await apiRequest(`/products/${productId}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      showToast('Product deleted.');
    } catch (err) {
      setError(err.message || 'Could not delete product.');
    }
  };

  const handleConfirmOrder = async (orderId) => {
    try {
      const res = await apiRequest(`/orders/${orderId}/confirm`, {
        method: 'PATCH',
      });
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, status: res.order.status, confirmedAt: res.order.confirmedAt } : o
        )
      );
      showToast('Order marked as Confirmed.');
    } catch (err) {
      setError(err.message || 'Could not confirm order.');
    }
  };

  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Header & Metrics */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E7E5E4] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
            Admin Studio
          </p>
          <h1 className="font-editorial mt-1 text-3xl text-[#18181B] sm:text-4xl">
            Store Operations
          </h1>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-xl border border-[#E7E5E4] bg-white px-4 py-2.5">
            <p className="text-[11px] font-medium text-[#78716C]">Pending Orders</p>
            <p className="tabular-nums mt-0.5 text-lg font-bold text-[#18181B]">
              {pendingOrdersCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E5E4] bg-white px-4 py-2.5">
            <p className="text-[11px] font-medium text-[#78716C]">Catalog SKUs</p>
            <p className="tabular-nums mt-0.5 text-lg font-bold text-[#18181B]">
              {products.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E5E4] bg-white px-4 py-2.5">
            <p className="text-[11px] font-medium text-[#78716C]">Gross Sales</p>
            <p className="tabular-nums mt-0.5 text-lg font-bold text-[#18181B]">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {toast && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#15803D]/25 bg-[#15803D]/5 px-4 py-3 text-xs font-semibold text-[#15803D]">
          <CheckCircleIcon className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="mt-5 rounded-xl border border-[#B91C1C]/20 bg-[#B91C1C]/5 p-4 text-sm text-[#B91C1C]">
          {error}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-[#E7E5E4] bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'orders'
                ? 'bg-[#18181B] text-white'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            Customer Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'products'
                ? 'bg-[#18181B] text-white'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            Inventory & Products ({products.length})
          </button>
        </div>

        {activeTab === 'products' && (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C2410C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#9A3412]"
          >
            <PlusIcon className="h-4 w-4" />
            Add new product
          </button>
        )}
      </div>

      {loading ? (
        <div className="mt-8 h-64 animate-pulse rounded-2xl border border-[#E7E5E4] bg-white" />
      ) : activeTab === 'orders' ? (
        /* ORDERS TAB */
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-[#E7E5E4] bg-white p-10 text-center text-sm text-[#57534E]">
              No customer orders placed yet.
            </div>
          ) : (
            orders.map((order) => {
              const isConfirmed = order.status === 'Confirmed';
              return (
                <article
                  key={order._id}
                  className="rounded-2xl border border-[#E7E5E4] bg-white p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E5E4] pb-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="tabular-nums text-xs font-bold uppercase tracking-wider text-[#18181B]">
                          Order #{order._id.slice(-6).toUpperCase()}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isConfirmed
                              ? 'bg-[#15803D]/10 text-[#15803D]'
                              : 'bg-[#B45309]/10 text-[#B45309]'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#57534E]">
                        Customer:{' '}
                        <strong className="text-[#18181B]">
                          {order.user?.name || order.shippingAddress?.fullName}
                        </strong>{' '}
                        ({order.user?.email || 'N/A'}) •{' '}
                        {new Date(order.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="tabular-nums text-base font-bold text-[#18181B]">
                        ₹{order.totalAmount.toLocaleString('en-IN')}
                      </span>

                      {!isConfirmed && (
                        <button
                          type="button"
                          onClick={() => handleConfirmOrder(order._id)}
                          className="rounded-lg bg-[#C2410C] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#9A3412]"
                        >
                          Confirm Order
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-12">
                    <ul className="space-y-1.5 text-xs md:col-span-7">
                      {order.items.map((item, idx) => (
                        <li
                          key={`${order._id}-item-${idx}`}
                          className="flex justify-between rounded-lg bg-[#FAF9F6] px-3 py-2"
                        >
                          <span className="font-medium text-[#18181B]">
                            {item.name}{' '}
                            <span className="tabular-nums text-[#78716C]">× {item.quantity}</span>
                          </span>
                          <span className="tabular-nums font-semibold text-[#18181B]">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] p-3 text-xs text-[#57534E] md:col-span-5">
                      <p className="font-semibold text-[#18181B]">Shipping Destination</p>
                      <p className="mt-1">{order.shippingAddress?.fullName}</p>
                      <p>{order.shippingAddress?.addressLine}</p>
                      <p>
                        {order.shippingAddress?.city} — {order.shippingAddress?.postalCode}
                      </p>
                      <p className="mt-1 tabular-nums">Phone: {order.shippingAddress?.phone}</p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      ) : (
        /* PRODUCTS TAB */
        <div className="mt-6 space-y-6">
          {editorOpen && (
            <form
              onSubmit={handleSaveProduct}
              className="rounded-2xl border border-[#C2410C]/40 bg-white p-6"
            >
              <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-3">
                <h2 className="font-editorial text-xl text-[#18181B]">
                  {editingId ? 'Edit Product' : 'Create New Product'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="text-xs font-medium text-[#57534E] hover:text-[#18181B]"
                >
                  Cancel
                </button>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">Product name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#C2410C] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">Category</label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Kitchen, Workspace, Carry..."
                    className="mt-1 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#C2410C] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#18181B]">Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="tabular-nums mt-1 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#C2410C] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#18181B]">Stock</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      className="tabular-nums mt-1 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#C2410C] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#18181B]">Image URL</label>
                  <input
                    type="url"
                    required
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="mt-1 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#C2410C] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#18181B]">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                      className="h-4 w-4 accent-[#C2410C]"
                    />
                    Feature on Home Page
                  </label>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold text-[#18181B]">Description</label>
                  <textarea
                    rows={2}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#C2410C] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-lg border border-[#E7E5E4] px-4 py-2 text-xs font-semibold text-[#57534E]"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="rounded-lg bg-[#C2410C] px-5 py-2 text-xs font-semibold text-white hover:bg-[#9A3412] disabled:opacity-60"
                >
                  {savingProduct ? 'Saving...' : editingId ? 'Save changes' : 'Create product'}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-hidden rounded-2xl border border-[#E7E5E4] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7E5E4] bg-[#FAF9F6] text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Featured</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5E4]">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-10 w-10 rounded-lg bg-[#F5F5F4] object-cover"
                          />
                          <div>
                            <p className="font-semibold text-[#18181B]">{product.name}</p>
                            <p className="line-clamp-1 max-w-xs text-xs text-[#78716C]">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#57534E]">{product.category}</td>
                      <td className="tabular-nums px-4 py-3 font-semibold text-[#18181B]">
                        ₹{product.price.toLocaleString('en-IN')}
                      </td>
                      <td className="tabular-nums px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            product.stock <= 5
                              ? 'bg-[#B91C1C]/10 text-[#B91C1C]'
                              : 'bg-[#F5F5F4] text-[#18181B]'
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {product.isFeatured ? (
                          <span className="rounded-full bg-[#C2410C]/10 px-2.5 py-0.5 font-semibold text-[#9A3412]">
                            Featured
                          </span>
                        ) : (
                          <span className="text-[#A8A29E]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(product)}
                            className="rounded-lg border border-[#E7E5E4] px-2.5 py-1 text-xs font-medium text-[#18181B] hover:bg-[#FAF9F6]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product._id, product.name)}
                            className="rounded-lg border border-[#E7E5E4] p-1.5 text-[#78716C] hover:border-[#B91C1C]/40 hover:text-[#B91C1C]"
                            aria-label={`Delete ${product.name}`}
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
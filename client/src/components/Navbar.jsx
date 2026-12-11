import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BagIcon } from './Icons';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-base font-medium whitespace-nowrap transition-colors ${
      isActive ? 'text-[#C2410C]' : 'text-[#57534E] hover:text-[#18181B]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E5E4] bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="flex h-18 w-full items-center justify-between px-3 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-4">
        <div className="flex items-center justify-start">
          <Link
            to="/"
            className="font-editorial text-2xl tracking-tight text-[#18181B] sm:text-3xl"
          >
            KOVA
          </Link>
        </div>

        <nav className="hidden items-center justify-center gap-8 sm:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Catalog
          </NavLink>
          {isAuthenticated && !isAdmin && (
            <NavLink to="/orders" className={navLinkClass}>
              Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin Studio
            </NavLink>
          )}
        </nav>

        <div className="flex items-center justify-end gap-2.5 sm:gap-3.5">
          {!isAdmin && (
            <Link
              to="/cart"
              className="relative inline-flex items-center gap-2 rounded-full border border-[#E7E5E4] bg-white px-3.5 py-2 text-sm font-medium text-[#18181B] transition hover:border-[#D6D3D1]"
              aria-label="Shopping bag"
            >
              <BagIcon className="h-4 w-4 text-[#57534E]" />
              <span className="hidden md:inline">Bag</span>
              {totalItems > 0 && (
                <span className="tabular-nums rounded-full bg-[#C2410C] px-1.5 py-0.5 text-xs font-semibold text-white">
                  {totalItems}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden items-center gap-2 lg:flex">
                <span className="text-sm text-[#57534E]">{user.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                    isAdmin
                      ? 'bg-[#C2410C]/15 text-[#9A3412]'
                      : 'bg-[#E7E5E4]/80 text-[#57534E]'
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-[#E7E5E4] bg-white px-3.5 py-2 text-sm font-medium text-[#18181B] transition hover:bg-[#F5F5F4]"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#57534E] transition hover:text-[#18181B]"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[#18181B] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[#27272A]"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 border-t border-[#E7E5E4]/70 px-3 py-2.5 sm:hidden">
        <NavLink to="/" end className={navLinkClass}>
          Home
        </NavLink>
        <NavLink to="/shop" className={navLinkClass}>
          Catalog
        </NavLink>
        {isAuthenticated && !isAdmin && (
          <NavLink to="/orders" className={navLinkClass}>
            Orders
          </NavLink>
        )}
        {isAdmin && (
          <NavLink to="/admin" className={navLinkClass}>
            Admin Studio
          </NavLink>
        )}
      </div>
    </header>
  );
}
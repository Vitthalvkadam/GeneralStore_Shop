import { Link, NavLink } from 'react-router-dom';
import { ClipboardList, ShoppingBasket, Store } from 'lucide-react';
import Logo from './Logo.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { count } = useCart();
  const { isAdmin } = useAuth();
  return (
    <header className="sticky top-0 z-30 px-3 pt-3">
      <div className="max-w-6xl mx-auto bg-cream border-[2.5px] border-ink rounded-2xl shadow-popsm flex items-center justify-between gap-2 px-3 py-2">
        <Link to="/" aria-label="ShopReady home"><Logo /></Link>
        <nav className="flex items-center gap-2" aria-label="Main">
          <NavLink to="/orders" className="btn btn-sm"><ClipboardList size={18} /><span className="hidden sm:inline">My orders</span></NavLink>
          <NavLink to={isAdmin ? '/admin' : '/admin/login'} className="btn btn-sm btn-yellow"><Store size={18} /><span className="hidden sm:inline">{isAdmin ? 'Shop panel' : 'Shopkeeper'}</span></NavLink>
          <NavLink to="/cart" className="btn btn-sm btn-green">
            <ShoppingBasket size={18} /><span className="hidden sm:inline">Basket</span>
            <span className="badge bg-cream" aria-label={`${count} items`}>{count}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

import { Link, Outlet, Route, Routes } from 'react-router-dom';
import Header from './components/Header.jsx';
import Shop from './pages/Shop.jsx';
import Cart from './pages/Cart.jsx';
import OrderPage from './pages/OrderPage.jsx';
import MyOrders from './pages/MyOrders.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import RequireAdmin from './components/RequireAdmin.jsx';

function Layout() {
  return (
    <>
      <Header />
      <main className="max-w-6xl mx-auto px-3 py-6 pb-28"><Outlet /></main>
    </>
  );
}

const NotFound = () => (
  <div className="card p-8 text-center max-w-md mx-auto">
    <h1 className="text-3xl">Page not found</h1>
    <Link to="/" className="btn btn-green mt-4">Back to the shop</Link>
  </div>
);

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Shop />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/order/:code" element={<OrderPage />} />
        <Route path="/orders" element={<MyOrders />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

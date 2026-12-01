import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, PackagePlus, QrCode, ClipboardCheck, Trash2 } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FEATURES = [
  [PackagePlus, 'bg-mint', 'Add products with their photo'],
  [ClipboardCheck, 'bg-sun', 'See orders before customers arrive'],
  [QrCode, 'bg-lilac', 'UPI QR so people pay from home'],
  [Trash2, 'bg-tangerine', 'Remove what’s out of stock'],
];

export default function AdminLogin() {
  const { login, isAdmin } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (isAdmin) return <Navigate to="/admin" replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try { await login(email, password); nav('/admin', { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="card overflow-hidden grid md:grid-cols-2 max-w-4xl mx-auto my-4 md:my-10">
      <div className="bg-sun p-7 md:border-r-[2.5px] border-ink">
        <Logo size="lg" />
        <h1 className="text-3xl mt-8 leading-tight">Your store,<br />on one tidy desk.</h1>
        <ul className="mt-6 space-y-3">
          {FEATURES.map(([Icon, color, text]) => (
            <li key={text} className="flex items-center gap-3 font-bold">
              <span className={`tile w-11 h-11 ${color}`}><Icon size={22} strokeWidth={2.5} /></span>{text}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm font-bold text-brown">Only the shopkeeper can log in here.</p>
      </div>

      <div className="flex flex-col">
        <div className="bg-tangerine border-b-[2.5px] border-ink px-6 py-3.5"><h2 className="text-xl">Welcome back</h2></div>
        <form onSubmit={submit} className="p-6 space-y-5">
          <p className="font-semibold text-brown">Log in to open your shop panel.</p>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <div className="relative">
              <input id="password" type={show ? 'text' : 'password'} required className="input pr-12" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 cursor-pointer" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          {error && <p role="alert" className="font-bold text-[#B3261E]">{error}</p>}
          <button className="btn btn-green w-full !py-3 text-lg" disabled={busy}><LogIn size={20} />{busy ? 'Logging in…' : 'Log in'}</button>
          <p className="text-center font-semibold">Just shopping? <Link to="/" className="underline decoration-tangerine decoration-4 underline-offset-4">Go to the store</Link></p>
        </form>
      </div>
    </div>
  );
}

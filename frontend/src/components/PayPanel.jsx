import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Smartphone } from 'lucide-react';
import { gpayLink, paytmLink, phonepeLink, upiLink } from '../lib/upi.js';
import { api } from '../lib/api.js';
import { inr } from '../lib/format.js';

/** QR code + one-tap buttons for payment apps. The shopkeeper confirms receipt afterwards. */
export default function PayPanel({ order, settings, onChanged }) {
  const [utr, setUtr] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pay = { pa: settings.upiId, pn: settings.upiName || settings.shopName, am: order.total, tn: order.code };

  async function claim() {
    setBusy(true); setError('');
    try { onChanged(await api.claimPayment(order.code, utr.trim())); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  if (order.paymentStatus === 'CLAIMED') {
    return (
      <div className="card p-5 bg-sun">
        <h2 className="text-xl">Thanks! Waiting for the shopkeeper to confirm</h2>
        <p className="font-semibold mt-1">Show your pickup code at the counter. If you paid by UPI, they will see it in their app.</p>
      </div>
    );
  }

  return (
    <section className="card overflow-hidden" aria-labelledby="pay-h">
      <div className="bg-tangerine border-b-[2.5px] border-ink px-5 py-3"><h2 id="pay-h" className="text-xl">Pay {inr(order.total)} by UPI</h2></div>
      <div className="p-5 grid sm:grid-cols-[auto_1fr] gap-5 items-start">
        <div className="mx-auto bg-white border-[2.5px] border-ink rounded-2xl p-3">
          <QRCodeSVG value={upiLink(pay)} size={176} level="M" />
          <p className="text-center text-xs font-bold mt-2 break-all max-w-44">{settings.upiId}</p>
        </div>
        <div>
          <p className="font-semibold text-brown mb-3 flex gap-2"><Smartphone size={20} className="shrink-0 mt-0.5" />On your phone, tap an app. On a computer, scan the QR with any UPI app.</p>
          <div className="grid grid-cols-2 gap-2.5">
            <a className="btn btn-green col-span-2" href={upiLink(pay)}>Pay with any UPI app</a>
            <a className="btn btn-sm" href={gpayLink(pay)}>GPay</a>
            <a className="btn btn-sm" href={phonepeLink(pay)}>PhonePe</a>
            <a className="btn btn-sm col-span-2" href={paytmLink(pay)}>Paytm</a>
          </div>
          <div className="mt-5">
            <label className="label" htmlFor="utr">After paying: UPI reference number (optional)</label>
            <input id="utr" className="input" inputMode="numeric" placeholder="12-digit reference" value={utr} onChange={(e) => setUtr(e.target.value)} />
            {error && <p role="alert" className="mt-2 font-bold text-[#B3261E]">{error}</p>}
            <button className="btn btn-yellow w-full mt-3" onClick={claim} disabled={busy}>{busy ? 'Saving…' : 'I have paid'}</button>
          </div>
        </div>
      </div>
    </section>
  );
}

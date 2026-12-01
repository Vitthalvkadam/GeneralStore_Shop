import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../../lib/api.js';
import { upiLink } from '../../lib/upi.js';

export default function SettingsTab() {
  const [f, setF] = useState({ shopName: '', upiId: '', upiName: '' });
  const [msg, setMsg] = useState({ ok: true, text: '' });
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.settings().then(setF).catch((e) => setMsg({ ok: false, text: e.message })); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setBusy(true); setMsg({ ok: true, text: '' });
    try { setF(await api.saveSettings(f)); setMsg({ ok: true, text: 'Saved. Customers will now see this UPI ID at payment.' }); }
    catch (err) { setMsg({ ok: false, text: err.message }); }
    finally { setBusy(false); }
  }

  return (
    <div className="grid md:grid-cols-[1fr_280px] gap-6 items-start">
      <form onSubmit={save} className="card overflow-hidden">
        <div className="bg-tangerine border-b-[2.5px] border-ink px-5 py-3"><h2 className="text-xl">Payment & shop details</h2></div>
        <div className="p-5 space-y-4">
          <div><label className="label" htmlFor="sn">Shop name</label><input id="sn" className="input" required maxLength={60} value={f.shopName} onChange={set('shopName')} /></div>
          <div><label className="label" htmlFor="un">Name shown in payment apps</label><input id="un" className="input" maxLength={60} value={f.upiName} onChange={set('upiName')} placeholder="e.g. Sharma General Store" /></div>
          <div><label className="label" htmlFor="ui">Your UPI ID</label>
            <input id="ui" className="input" value={f.upiId} onChange={set('upiId')} placeholder="shopname@okaxis" autoCapitalize="none" />
            <p className="text-sm font-semibold text-brown mt-1.5">Leave empty to turn off UPI. Customers can still pay at the shop.</p></div>
          {msg.text && <p role={msg.ok ? 'status' : 'alert'} className={`font-bold ${msg.ok ? '' : 'text-[#B3261E]'}`}>{msg.text}</p>}
          <button className="btn btn-green" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>

      <aside className="card p-5 text-center">
        <h3 className="text-lg mb-3">QR preview</h3>
        {f.upiId ? (
          <>
            <div className="inline-block bg-white border-[2.5px] border-ink rounded-2xl p-3"><QRCodeSVG value={upiLink({ pa: f.upiId, pn: f.upiName || f.shopName })} size={180} /></div>
            <p className="text-sm font-semibold text-brown mt-3">Scan with your own phone to test. Customers get a QR with their order amount filled in.</p>
          </>
        ) : <p className="font-semibold text-brown">Enter a UPI ID to see the QR.</p>}
      </aside>
    </div>
  );
}

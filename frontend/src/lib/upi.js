// UPI deep links. Amount is always 2 decimals, spaces must be %20 (not '+').
function query({ pa, pn, am, tn }) {
  const p = new URLSearchParams({ pa, pn: pn || 'Shop', cu: 'INR' });
  if (am) p.set('am', Number(am).toFixed(2));
  if (tn) p.set('tn', tn);
  return p.toString().replace(/\+/g, '%20');
}

export const upiLink = (o) => `upi://pay?${query(o)}`; // opens the phone's app chooser
export const gpayLink = (o) => `tez://upi/pay?${query(o)}`;
export const phonepeLink = (o) => `phonepe://pay?${query(o)}`;
export const paytmLink = (o) => `paytmmp://pay?${query(o)}`;

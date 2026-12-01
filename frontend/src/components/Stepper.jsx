import { Minus, Plus } from 'lucide-react';

export default function QtyStepper({ qty, onChange, label }) {
  return (
    <div className="inline-flex items-center border-[2.5px] border-ink rounded-xl bg-cream overflow-hidden" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" className="px-2.5 py-1.5 bg-sun cursor-pointer" onClick={() => onChange(qty - 1)} aria-label={`Remove one ${label}`}><Minus size={16} strokeWidth={3} /></button>
      <span className="min-w-8 text-center font-display font-bold" aria-live="polite">{qty}</span>
      <button type="button" className="px-2.5 py-1.5 bg-mint cursor-pointer" onClick={() => onChange(qty + 1)} aria-label={`Add one ${label}`}><Plus size={16} strokeWidth={3} /></button>
    </div>
  );
}

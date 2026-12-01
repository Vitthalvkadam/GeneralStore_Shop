import { Plus } from 'lucide-react';
import ProductImage from './ProductImage.jsx';
import QtyStepper from './Stepper.jsx';
import { inr } from '../lib/format.js';

export default function ProductCard({ product, qty, onAdd, onQty }) {
  return (
    <article className="bg-cream border-[2.5px] border-ink rounded-2xl p-2.5 flex flex-col gap-2 shadow-popsm">
      <ProductImage product={product} className="w-full aspect-square rounded-xl border-2 border-ink" emojiClass="text-6xl" />
      <div className="px-0.5 flex-1">
        <h3 className="font-display font-semibold leading-tight text-[17px]">{product.name}</h3>
        <p className="text-sm text-brown font-semibold">{product.unitSize}</p>
      </div>
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="font-display font-bold text-lg">{inr(product.price)}</span>
        {qty > 0 ? (
          <QtyStepper qty={qty} onChange={(n) => onQty(product.id, n)} label={product.name} />
        ) : (
          <button className="btn btn-green btn-sm" onClick={() => onAdd(product)} aria-label={`Add ${product.name} to basket`}>
            <Plus size={16} strokeWidth={3} /> Add
          </button>
        )}
      </div>
    </article>
  );
}

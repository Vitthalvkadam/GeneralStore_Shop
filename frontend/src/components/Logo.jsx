import { ShoppingBasket } from 'lucide-react';

export default function Logo({ size = 'md' }) {
  const big = size === 'lg';
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`tile bg-tangerine ${big ? 'w-12 h-12' : 'w-10 h-10'}`}>
        <ShoppingBasket size={big ? 26 : 22} strokeWidth={2.5} />
      </span>
      <span className={`font-display font-bold ${big ? 'text-3xl' : 'text-2xl'}`}>
        Shop<span className="text-[#E8690B]">Ready</span>
      </span>
    </span>
  );
}

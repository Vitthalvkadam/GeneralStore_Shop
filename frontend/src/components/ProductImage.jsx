import { useState } from 'react';
import { emojiFor, tintFor } from '../lib/emoji.js';

/** Real photo if the shopkeeper uploaded one, otherwise an automatic illustration tile. */
export default function ProductImage({ product, className = '', emojiClass = 'text-5xl' }) {
  const [failed, setFailed] = useState(false);
  if (product.imageUrl && !failed) {
    return <img src={product.imageUrl} alt={product.name} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
  }
  return (
    <div className={`flex items-center justify-center ${className}`} style={{ background: tintFor(product.category) }} role="img" aria-label={product.name}>
      <span className={emojiClass} aria-hidden="true">{emojiFor(product.name, product.category)}</span>
    </div>
  );
}

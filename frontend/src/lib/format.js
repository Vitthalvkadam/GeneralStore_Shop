export const inr = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });

export const when = (iso) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const STATUS_LABEL = { PLACED: 'Being prepared', READY: 'Ready for pickup', COLLECTED: 'Collected', CANCELLED: 'Cancelled' };
export const STATUS_COLOR = { PLACED: 'bg-sun', READY: 'bg-mint', COLLECTED: 'bg-lilac', CANCELLED: 'bg-berry' };
export const PAY_LABEL = { PENDING: 'Unpaid', CLAIMED: 'Paid? checking', CONFIRMED: 'Paid' };
export const PAY_COLOR = { PENDING: 'bg-cream', CLAIMED: 'bg-sun', CONFIRMED: 'bg-mint' };

/** Shrinks big phone photos in the browser before upload (max 800px, JPEG). */
export async function shrinkImage(file, max = 800) {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
    return new File([blob], 'product.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

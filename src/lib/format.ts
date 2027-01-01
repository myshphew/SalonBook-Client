/** $185 for whole dollars, $60.50 otherwise. */
export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
  }).format(price);
}

export function formatDuration(minutes: number) {
  return `${minutes} min`;
}

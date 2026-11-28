const currency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });

export function formatPrice(value: string) {
  return currency.format(Number(value));
}

const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

// Prices are stored in cents (370 -> "€3.70").
export const formatPrice = (cents) => euro.format(cents / 100);

// Sized items show their smallest price as "From €9.00".
export const formatItemPrice = (item) => (item.fromPrice ? `From ${formatPrice(item.price)}` : formatPrice(item.price));
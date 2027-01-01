// Temporary promotional offers, shared by the website and the order server.
// To end an offer, set `active: false`. With no active offers, the menu hides the category.
import { menuSource } from "./menuSource.js";

export const OFFERS_CATEGORY = "Promotional Offers";

// The customer picks one item from `from` and gets two of it.
// `secondRate` is what the second one costs: 0 is free, 0.5 is half price.
const OFFERS = [
  {
    active: true,
    name: "Duo Burger Deal",
    description: "Buy one burger and get another burger free.",
    from: "Burgers",
    secondRate: 0,
    group: { id: "burger", label: "Burger" },
  },
  {
    active: true,
    name: "Pizza Duo Deal",
    description: 'Buy one 12" pizza and get your second 12" pizza at half price.',
    from: "Pizzas",
    size: '12"',
    secondRate: 0.5,
    group: { id: "pizza", label: "Pizza" },
    extraToppings: true, // optional, added to both pizzas
  },
];

// `price` on each choice is the total for both, in cents.
// `price` on the offer is the cheapest choice, shown as "From €x".
export const offers = OFFERS.filter((offer) => offer.active).map((offer) => {
  const source = menuSource.filter((item) => item.category === offer.from);
  const choices = source.map((item) => {
    const single = offer.size
      ? item.sizes.find((size) => size.label === offer.size).price
      : item.price;
    return {
      name: item.name,
      lineName: `2 x ${item.name}`, // what the cart, receipt and kitchen see
      price: single + Math.round(single * offer.secondRate),
      allergens: item.allergens ?? [],
    };
  });
  return {
    ...offer,
    category: OFFERS_CATEGORY,
    choices,
    price: Math.min(...choices.map((choice) => choice.price)),
    allergens: [...new Set(choices.flatMap((choice) => choice.allergens))],
  };
});

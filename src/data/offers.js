// Temporary promotional offers, shared by the website and the order server.
// To end an offer, set `active: false`. With no active offers, the menu hides the category.
import { menuSource } from "./menuSource.js";

export const OFFERS_CATEGORY = "Promotional Offers";

// The customer picks two items from `from`.
// With `secondRate`, the first is full price and the second is that fraction of its price.
// With `dearerOnly`, they pay only the more expensive of the two.
const OFFERS = [
  {
    active: true,
    name: "Duo Burger Deal",
    description: "Buy a burger and get another for free.",
    from: "Burgers",
    dearerOnly: true,
    group: { id: "burger", label: "Burger" },
  },
  {
    active: true,
    name: "Pizza Duo Deal",
    description: 'Buy two 12" pizzas and get the more expensive pizza at half price.',
    from: "Pizzas",
    size: '12"',
    secondRate: 0.5,
    halfPriceDearer: true,
    group: { id: "pizza", label: "Pizza" },
    extraToppings: true, // optional, chosen separately for each pizza
  },
];

// For each choice, `first` and `second` are what it adds in that position, in cents.
// `price` on the offer is the cheapest possible total, shown as "From €x".
export const offers = OFFERS.filter((offer) => offer.active).map((offer) => {
  const source = menuSource.filter((item) => item.category === offer.from);
  const choices = source.map((item) => {
    const single = offer.size
      ? item.sizes.find((size) => size.label === offer.size).price
      : item.price;
    return {
      name: item.name,
      single,
      second: offer.dearerOnly ? single : Math.round(single * offer.secondRate),
      allergens: item.allergens ?? [],
    };
  });
  const min = Math.min(...choices.map((choice) => choice.single));
  const minSecond = Math.min(...choices.map((choice) => choice.second));
  return {
    ...offer,
    category: OFFERS_CATEGORY,
    price: offer.dearerOnly ? min : min + minSecond,
    // each choice's extra cost over the cheapest, per position
    choices: choices.map((choice) => ({
      ...choice,
      extra1: choice.single - min,
      extra2: choice.second - (offer.dearerOnly ? min : minSecond),
    })),
    allergens: [...new Set(choices.flatMap((choice) => choice.allergens))],
  };
});

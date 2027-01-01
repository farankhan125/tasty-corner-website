// Server-side prices and choices for the promotional offers.
// Must match choicesFor() in src/data/offersMenu.js
import { offers } from '../../src/data/offers.js';
import { toppingsSource } from '../../src/data/menuSource.js';
import { EXTRA_TOPPING_PRICE } from '../../src/data/prices.js';

const slug = (t) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function groupsFor(offer) {
  const groups = {
    [offer.group.id]: {
      min: 1,
      max: 1,
      options: new Map(offer.choices.map((c) =>
        [slug(c.name), { name: c.lineName, price: c.price - offer.price }])),
    },
  };
  if (offer.extraToppings) {
    groups['extra-toppings'] = {
      min: 0,
      max: 6,
      options: new Map(toppingsSource.map((t) =>
        [slug(t.name), { name: `${t.name} (both pizzas)`, price: EXTRA_TOPPING_PRICE * 2 }])),
    };
  }
  return groups;
}

export const offerItems = new Map(offers.map((offer) =>
  [slug(offer.name), { name: offer.name, price: offer.price, groups: groupsFor(offer) }]));

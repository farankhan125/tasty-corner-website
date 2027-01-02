// Server-side prices and choices for the promotional offers.
// Must match choicesFor() in src/data/offersMenu.js
import { offers } from '../../src/data/offers.js';
import { toppingsSource } from '../../src/data/menuSource.js';
import { EXTRA_TOPPING_PRICE } from '../../src/data/prices.js';

const slug = (t) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function groupsFor(offer) {
  const pick = (number) => ({
    min: 1,
    max: 1,
    payDifferenceOver: number === 2 && offer.dearerOnly ? `${offer.group.id}-1` : undefined,
    halfPriceDearerOver: number === 2 && offer.halfPriceDearer ? `${offer.group.id}-1` : undefined,
    options: new Map(offer.choices.map((c) => [slug(c.name), {
      name: `${number === 1 ? '1st' : '2nd'}: ${c.name}`,
      price: 0,
      fullPrice: c.single,
    }])),
  });
  const toppings = (number) => ({
    min: 0,
    max: 6,
    options: new Map(toppingsSource.map((t) => [slug(t.name), {
      name: `${number === 1 ? '1st' : '2nd'} extra topping: ${t.name}`,
      price: EXTRA_TOPPING_PRICE,
    }])),
  });
  return {
    [`${offer.group.id}-1`]: pick(1),
    [`${offer.group.id}-2`]: pick(2),
    ...(offer.extraToppings
      ? { 'extra-toppings-1': toppings(1), 'extra-toppings-2': toppings(2) }
      : {}),
  };
}

export const offerItems = new Map(offers.map((offer) =>
  [slug(offer.name), {
    name: offer.name,
    price: offer.halfPriceDearer ? 0 : offer.price,
    groups: groupsFor(offer),
  }]));

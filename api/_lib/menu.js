import { menuSource, toppingsSource } from '../../src/data/menuSource.js';
import { EXTRA_TOPPING_PRICE, CHEESE_PRICE } from '../../src/data/prices.js';
import { offerItems } from './offers.js';

const slug = (t) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const items = new Map(menuSource.map((item) => [slug(item.name), item]));

const option = (name, price = 0) => [slug(name), { name, price }];
const category = (c) =>
  new Map(menuSource.filter((i) => i.category === c)
    .map((i) => [slug(i.name), { name: i.name.replace(/ \(4 oz\)$/, ''), price: 0 }]));
const named = (...names) => new Map(names.map((n) => option(n)));
const toppings = (price) => new Map(toppingsSource.map((t) => option(t.name, price)));
const group = (label, min, max, options, repeat = false) => ({ label, min, max, options, repeat });

const cans = (n) => group(n === 1 ? 'Can' : 'Cans', n, n,
  named('Coke Can', 'Coke Zero Can', 'Diet Coke Can', 'Fanta Orange Can', 'Fanta Lemon Can', '7Up Free Can', '7Up Can'), true);
const drink = group('1.5L drink', 1, 1, named('Coke 1.5L', '7Up 1.5L', 'Diet Coke 1.5L'));
const free = (n) => group('Toppings', n, n, toppings(0));
const extra = group('Extra toppings', 0, 6, toppings(EXTRA_TOPPING_PRICE));
const side = group('Side order', 1, 1, category('Side Orders'));
const sauce = group('Sauce', 1, 1, category('Sauces & Dips'));
const burger = group('Burger', 1, 1, named('Chicken Burger', 'Veggie Burger', 'Butter Beef Burger'));
const chipsOrWedges = group('Chips or wedges', 1, 1, named('Regular Chips', 'Potato Wedges'));
const cheese = group('Extras', 0, 1, new Map([option('Cheese', CHEESE_PRICE)]));

// Must match choicesFor() in src/data/menu.js
function groupsFor(item) {
  const size = item.sizes && group('Size', 1, 1,
    new Map(item.sizes.map((s) => option(s.label, s.price - item.sizes[0].price))));
  switch (item.category) {
    case 'Meal Deals': return { cans: cans(1) };
    case 'Loaded Boxes': return { cheese, ...(item.name === 'Spice Box' ? { sauce } : {}) };
    case 'Chips': return { size };
    case 'Pizzas': return { size, 'extra-toppings': extra };
    case 'Pizza Meal Deals':
      return { toppings: free(2), 'extra-toppings': extra,
        ...(item.name.startsWith('14') ? { drink } : { cans: cans(1) }) };
    case 'Family Deals': {
      const base = { toppings: free(3), side, 'extra-toppings': extra };
      if (item.name === 'Deal for 2') return { ...base, cans: cans(2) };
      if (item.name === 'Family Meal 1') return { ...base, burger };
      return { ...base, 'chips-or-wedges': chipsOrWedges };
    }
    case 'Nachos': return { sauce };
    case 'Golden Fresh Cod': return item.name.includes('Sauce') ? { sauce } : {};
    default: return {};
  }
}

// Returns the real name, unit price and options, or null if anything isn't on the menu
export function priceLine(id, modifiers) {
  const item = items.get(id) ?? offerItems.get(id);
  if (!item || !Array.isArray(modifiers) || modifiers.length > 30) return null;
  const groups = item.groups ?? groupsFor(item);
  const counts = {};
  const seen = new Set();
  const options = [];
  let price = item.sizes ? item.sizes[0].price : item.price;

  for (const m of modifiers) {
    const g = Object.hasOwn(groups, m?.groupId) ? groups[m.groupId] : null;
    const choice = g?.options.get(m.optionId);
    const key = `${m?.groupId}:${m?.optionId}`;
    if (!choice || seen.has(key) || !Number.isInteger(m.quantity) || m.quantity < 1) return null;
    if (!g.repeat && m.quantity !== 1) return null;
    seen.add(key);
    counts[m.groupId] = (counts[m.groupId] ?? 0) + m.quantity;
    if (counts[m.groupId] > g.max) return null;
    price += choice.price * m.quantity;
    for (let i = 0; i < m.quantity; i += 1) options.push(choice.name);
  }

  // "Pay the dearer one": take off whatever the first pick already covers
  for (const [key, g] of Object.entries(groups)) {
    if (!g.payDifferenceOver) continue;
    const priceOf = (groupId) => {
      const chosen = modifiers.find((m) => m.groupId === groupId);
      return chosen ? groups[groupId].options.get(chosen.optionId).price : 0;
    };
    price -= Math.min(priceOf(key), priceOf(g.payDifferenceOver));
  }

  // Pizza duo: the more expensive of the two pizzas pays half price.
  for (const g of Object.values(groups)) {
    if (!g.halfPriceDearerOver) continue;
    const first = modifiers.find((m) => m.groupId === g.halfPriceDearerOver);
    const second = modifiers.find((m) => m.groupId ===
      Object.keys(groups).find((key) => groups[key] === g));
    if (!first || !second) break;
    const firstFull = groups[g.halfPriceDearerOver].options.get(first.optionId)?.fullPrice;
    const secondFull = g.options.get(second.optionId)?.fullPrice;
    if (!Number.isInteger(firstFull) || !Number.isInteger(secondFull)) break;

    const extras = price;
    price = Math.min(firstFull, secondFull) +
      Math.round(Math.max(firstFull, secondFull) * 0.5);
    price += extras;
  }

  const complete = Object.entries(groups).every(([key, g]) => (counts[key] ?? 0) >= g.min);
  return complete ? { name: item.name, price, options } : null;
}
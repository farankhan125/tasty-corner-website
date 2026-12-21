import { menuSource, toppingsSource } from "./menuSource";
import mealDealsImage from "../assets/meal-deals.jpg";
import kidsMealImage from "../assets/kids-meal.jpg";
import drinksImage from "../assets/drinks.jpg";
import fishImage from "../assets/fish.jpg";
import sideOrderImage from "../assets/side-order.jpg";
import dipsImage from "../assets/dips.jpg";
import burgerImage from "../assets/burger.jpg";
import pizzaImage from "../assets/pizza.jpg";
import chipsImage from "../assets/chips.jpg";
import nachosImage from "../assets/nachos.jpeg";
import baconCheeseBurgerImage from "../assets/bacon-cheese-burger.jpeg";
import bbqCowboyBurgerImage from "../assets/bbq-cowboy-burger.jpeg";
import texasChickenAndBaconImage from "../assets/texas-chicken-and-bacon-wrap.jpeg";

// The real menu. Raw items live in menuSource.js (generated from tasty_corner_menu.md);
// this file adds categories, photos, and the choices customers make (sizes, toppings, drinks...).
// All prices are in cents: €3.70 is 370.
const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=700&q=80`;

export const ALLERGENS = {
  G: "Cereals containing Gluten (Wheat)",
  E: "Eggs",
  M: "Milk (including Lactose)",
  MU: "Mustard",
  C: "Celery",
  F: "Fish",
};
export const allergenLabels = (codes = []) =>
  codes.map((code) => ALLERGENS[code]);

// One placeholder photo per category (swap any `image` for a real one). If a photo fails to load,
// the card shows the category's emoji tile instead. Order here = order on the menu page.
export const menuCategories = [
  {
    id: "meal-deals",
    name: "Meal Deals",
    emoji: "🍱",
    tint: "bg-[#ffd9d4]",
    image: mealDealsImage,
    fallbackImage: photo("1550547660-d9450f859349"),
  },
  {
    id: "family-deals",
    name: "Family Deals",
    emoji: "🥘",
    tint: "bg-[#fde3c4]",
    image: photo("1513104890138-7c749659a591"),
  },
  {
    id: "kids-meals",
    name: "Kids Meals",
    emoji: "🧸",
    tint: "bg-[#fff1b3]",
    image: kidsMealImage,
    fallbackImage: photo("1561758033-d89a9ad46330"),
  },
  {
    id: "drinks",
    name: "Drinks",
    emoji: "🥤",
    tint: "bg-[#d9eefc]",
    image: drinksImage,
    fallbackImage: photo("1544145945-f90425340c7e"),
  },
  {
    id: "pizza-meal-deals",
    name: "Pizza Meal Deals",
    emoji: "🏷️",
    tint: "bg-[#f6dcef]",
    image: photo("1565299624946-b28f40a0ae38"),
  },
  {
    id: "pizzas",
    name: "Pizzas",
    emoji: "🍕",
    tint: "bg-[#ffe0cc]",
    image: pizzaImage,
    fallbackImage: photo("1513104890138-7c749659a591"),
  },
  {
    id: "burgers",
    name: "Burgers",
    emoji: "🍔",
    tint: "bg-[#fde3c4]",
    image: burgerImage,
    fallbackImage: photo("1568901346375-23c9450c58cd"),
  },
  {
    id: "wraps",
    name: "Wraps",
    emoji: "🌯",
    tint: "bg-[#e5f4d6]",
    image: photo("1626700051175-6818013e1d4f"),
  },
  {
    id: "loaded-boxes",
    name: "Loaded Boxes",
    emoji: "🥡",
    tint: "bg-[#ffe8a8]",
    image: photo("1573080496219-bb080dd4f877"),
  },
  {
    id: "chips",
    name: "Chips",
    emoji: "🍟",
    tint: "bg-[#fff1b3]",
    image: chipsImage,
    fallbackImage: photo("1630384060421-cb20d0e0649d"),
  },
  {
    id: "nachos",
    name: "Nachos",
    emoji: "🌮",
    tint: "bg-[#ffe8a8]",
    image: nachosImage,
    fallbackImage: photo("1630384060421-cb20d0e0649d"),
  },
  {
    id: "fresh-cod",
    name: "Golden Fresh Cod",
    emoji: "🐟",
    tint: "bg-[#d8f0e6]",
    image: fishImage,
    fallbackImage: photo("1579208575657-c595a05383b7"),
  },
  {
    id: "side-orders",
    name: "Side Orders",
    emoji: "🍗",
    tint: "bg-[#ffd9d4]",
    image: sideOrderImage,
    fallbackImage: photo("1626645738196-c2a7c87a8f58"),
  },
  {
    id: "garlic-breads",
    name: "Garlic Breads",
    emoji: "🥖",
    tint: "bg-[#fdebc8]",
    image: photo("1573140401552-3fab0b24306f"),
  },
  {
    id: "sauces",
    name: "Sauces & Dips",
    emoji: "🥫",
    tint: "bg-[#e3e0ff]",
    image: dipsImage,
    fallbackImage: photo("1472476443507-c7a5948772fc"),
  },
];

export const categoriesById = Object.fromEntries(
  menuCategories.map((category) => [category.id, category]),
);
const categoryIdByName = Object.fromEntries(
  menuCategories.map((category) => [category.name, category.id]),
);
const categoryOrder = Object.fromEntries(
  menuCategories.map((category, index) => [category.id, index]),
);

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const itemImages = {
  "bacon-cheese-burger": baconCheeseBurgerImage,
  "bbq-cowboy-burger": bbqCowboyBurgerImage,
  "texas-chicken-and-bacon-wrap": texasChickenAndBaconImage,
};

// ---- Items -----------------------------------------------------------------------------------
// Sized items (chips, pizzas) start at their smallest size; the card shows "From €x".
const baseItems = menuSource
  .map(({ category, sizes, price, ...item }) => {
    const categoryId = categoryIdByName[category];
    const id = slug(item.name);

    return {
      id,
      categoryId,
      ...item,
      image: itemImages[id] ?? item.image,
      price: sizes ? sizes[0].price : price,
      sizes,
      fromPrice: Boolean(sizes),
      allergens: item.allergens ?? [],
      optionName:
        categoryId === "sauces"
          ? item.name.replace(/ \(4 oz\)$/, "")
          : undefined,
    };
  })
  .sort((a, b) => categoryOrder[a.categoryId] - categoryOrder[b.categoryId]); // stable: keeps file order inside a category

// ---- Choices ---------------------------------------------------------------------------------
// Group fields
//   type: 'single'    pick one (radio-style; optional groups can be un-picked)
//         'multiple'  pick several with a - / + stepper, up to `max` in total
//         'checklist' tick boxes, each option once, between `min` and `max` in total
//   min / max         how many choices are required / allowed (min: 0 means optional)
//   noun              singular word used in messages ("Choose 1 more topping")
//   title / label     title is the heading in the pop-up; label is the short name in the cart and receipt
//   showPrices        show full prices (€11.00) instead of "+ €2.00" (used for sizes)
//   options           [{ id, name, priceDelta, allergens?, default? }]  (priceDelta is in cents)
//   fromItems         use these menu item ids as the options, OR
//   fromCategory      use every item of that category as the options
const CANS = [
  "coke-can",
  "coke-zero-can",
  "diet-coke-can",
  "fanta-orange-can",
  "fanta-lemon-can",
  "7up-free-can",
  "7up-can",
];
const BIG_DRINKS = ["coke-1-5l", "7up-1-5l", "diet-coke-1-5l"];
const EXTRA_TOPPING_PRICE = 150;
const MAX_EXTRA_TOPPINGS = 6;

const toppingOptions = (priceDelta) =>
  toppingsSource.map((topping) => ({
    id: slug(topping.name),
    name: topping.name,
    priceDelta,
    allergens: topping.allergens,
  }));

const canGroup = (count) => ({
  id: "cans",
  title: count === 1 ? "Your can" : "Your cans",
  label: count === 1 ? "Can" : "Cans",
  noun: "can",
  type: count === 1 ? "single" : "multiple",
  min: count,
  max: count,
  fromItems: CANS,
});

const bigDrinkGroup = {
  id: "drink",
  title: "Your 1.5L drink",
  label: "1.5L drink",
  noun: "drink",
  type: "single",
  min: 1,
  max: 1,
  fromItems: BIG_DRINKS,
};

const freeToppings = (count) => ({
  id: "toppings",
  title: "Your toppings",
  label: "Toppings",
  noun: "topping",
  type: "checklist",
  min: count,
  max: count,
  options: toppingOptions(0),
});

const extraToppings = {
  id: "extra-toppings",
  title: "Extra toppings",
  label: "Extra toppings",
  noun: "topping",
  type: "checklist",
  min: 0,
  max: MAX_EXTRA_TOPPINGS,
  options: toppingOptions(EXTRA_TOPPING_PRICE),
};

const addCheese = {
  id: "cheese",
  title: "Add cheese",
  label: "Extras",
  noun: "extra",
  type: "single",
  min: 0,
  max: 1,
  options: [
    { id: "cheese", name: "Cheese", priceDelta: 150, allergens: ["M"] },
  ],
};

const sideOrderGroup = {
  id: "side",
  title: "Your side order",
  label: "Side order",
  noun: "side order",
  type: "single",
  min: 1,
  max: 1,
  fromCategory: "side-orders",
};

const sauceGroup = {
  id: "sauce",
  title: "Your sauce",
  label: "Sauce",
  noun: "sauce",
  type: "single",
  min: 1,
  max: 1,
  fromCategory: "sauces",
};

const familyBurgerGroup = {
  id: "burger",
  title: "Your burger",
  label: "Burger",
  noun: "burger",
  type: "single",
  min: 1,
  max: 1,
  fromItems: ["chicken-burger", "veggie-burger", "butter-beef-burger"],
};

const chipsOrWedgesGroup = {
  id: "chips-or-wedges",
  title: "Regular chips or wedges",
  label: "Chips or wedges",
  noun: "choice",
  type: "single",
  min: 1,
  max: 1,
  options: [
    { id: "regular-chips", name: "Regular Chips", priceDelta: 0 },
    {
      id: "potato-wedges",
      name: "Potato Wedges",
      priceDelta: 0,
      allergens: ["G"],
    },
  ],
};

// A required size choice. The first size is the item's base price; the others add the difference.
const sizeGroup = (sizes, preselectFirst) => ({
  id: "size",
  title: "Size",
  label: "Size",
  noun: "size",
  type: "single",
  min: 1,
  max: 1,
  showPrices: true,
  options: sizes.map((size, index) => ({
    id: slug(size.label),
    name: size.label,
    priceDelta: size.price - sizes[0].price,
    default: preselectFirst && index === 0,
  })),
});

function choicesFor(item) {
  switch (item.categoryId) {
    case "meal-deals":
      return [canGroup(1)];
    case "loaded-boxes":
      return [addCheese];
    case "chips":
      return [sizeGroup(item.sizes, true)];
    case "pizzas":
      return [sizeGroup(item.sizes, false), extraToppings];
    case "pizza-meal-deals":
      return item.id === "14-pizza-meal-deal"
        ? [freeToppings(2), bigDrinkGroup, extraToppings]
        : [freeToppings(2), canGroup(1), extraToppings];
    case "family-deals":
      if (item.id === "deal-for-2")
        return [freeToppings(3), sideOrderGroup, canGroup(2), extraToppings];
      if (item.id === "family-meal-1")
        return [
          freeToppings(3),
          sideOrderGroup,
          familyBurgerGroup,
          extraToppings,
        ];
      return [
        freeToppings(3),
        chipsOrWedgesGroup,
        sideOrderGroup,
        extraToppings,
      ]; // family-meal-2
    case "nachos":
      return [sauceGroup];
    case "fresh-cod":
      return item.id === "fresh-cod-with-chips-and-portion-of-sauce"
        ? [sauceGroup]
        : [];
    default:
      return [];
  }
}

// The 8 items featured on the homepage.
const BESTSELLERS = new Set([
  "12-pizza-meal-deal",
  "deal-for-2",
  "chicken-royal",
  "fresh-cod-with-chips-and-portion-of-sauce",
  "mexican-nacho-burger",
  "spice-box",
  "chicken-chilli-wrap",
  "chip-chilli-garlic-cheese-salad",
]);

export const menuItems = baseItems.map((item) => ({
  ...item,
  modifierGroups: choicesFor(item),
  bestseller: BESTSELLERS.has(item.id),
}));

export const sortOptions = [
  { value: "menu", label: "Menu order" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

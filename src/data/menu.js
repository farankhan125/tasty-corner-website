import { menuSource, toppingsSource } from "./menuSource";
import { EXTRA_TOPPING_PRICE, CHEESE_PRICE } from "./prices";
import { offerCategories, offerItems } from "./offersMenu";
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
import chickenBurgerImage from "../assets/chicken-burger.jpeg";
import veggieBurgerImage from "../assets/veggie-burger.jpeg";
import zingerBurgerImage from "../assets/zinger-burger.jpeg";
import chickenwrapMealImage from "../assets/chicken-wrap-meal.jpeg";
import bbqCowboyBurgerImage from "../assets/bbq-cowboy-burger.jpeg";
import fishBurgerImage from "../assets/fish-burger.jpg";
import chickenFilletBurgerImage from "../assets/chicken-fillet-burger.jpeg";
import butterChickenBurgerImage from "../assets/butter-chicken-burger.jpeg";
import butterBeefBurgerImage from "../assets/butter-beef-burger.jpg";
import texasChickenAndBaconImage from "../assets/texas-chicken-and-bacon-wrap.jpeg";
import chickenChilliWrapImage from "../assets/chicken-chilli-wrap.jpg";
import chickenGoujonWrapImage from "../assets/chicken-goujon-wrap.jpg";
import chickenTikkaWrapImage from "../assets/chicken-tikka-wrap.jpg";
import donerWrapImage from "../assets/doner-wrap.jpg";
import mexicanChickenWrapImage from "../assets/mexican-chicken-wrap.jpeg";
import curryCheeseBaconChipsImage from "../assets/curry-cheese-bacon-chips.png";
import garlicCheeseBaconChipsImage from "../assets/garlic-cheese-bacon-chips.jpg";
import tacoChipsImage from "../assets/taco-chips.jpg";
import curryCheeseChipsImage from "../assets/curry-cheese-chips.jpg";
import curryChipsImage from "../assets/curry-chips.jpg";
import cheeseChipsImage from "../assets/cheese-chips.jpg";
import garlicChipsImage from "../assets/garlic-chips.jpg";
import garlicCheeseChipsImage from "../assets/garlic-cheese-chips.jpg";
import cokeCanImage from "../assets/coke-can.jpeg";
import cokeZeroCanImage from "../assets/coke-zero-can.jpeg";
import dietCokeCanImage from "../assets/diet-coke-can.jpeg";
import fantaOrangeCanImage from "../assets/fanta-orange-can.jpeg";
import fantaLemonCanImage from "../assets/fanta-lemon-can.jpeg";
import sevenUpFreeCanImage from "../assets/7up-free-can.jpeg";
import sevenUpCanImage from "../assets/7up-can.jpeg";
import redBullImage from "../assets/redbull-can.jpeg";
import capriSunImage from "../assets/capri-sun.jpeg";
import waterImage from "../assets/water.jpeg";
import coke15LImage from "../assets/coke-1-5l.jpeg";
import sevenUp15LImage from "../assets/7up-1-5l.jpeg";
import dietCoke15LImage from "../assets/diet-coke-1-5l.jpeg";
import kidHamBurgerImage from "../assets/kid-ham-burger.jpeg";
import kidChickenNuggetsImage from "../assets/kid-chicken-nuggets.jpeg";
import kidFishFingerImage from "../assets/kid-fish-finger.jpeg";
import kidSausageBoxImage from "../assets/kid-sausage-box.jpeg";
import dealFor2Image from "../assets/deal-for-2.jpeg";
import familyMeal1Image from "../assets/family-meal-1.jpeg";
import familyMeal2Image from "../assets/family-meal-2.jpeg";
import chickenBurgerMealImage from "../assets/chicken-burger-meal.jpeg";
import chickenGoujonMealImage from "../assets/chicken-goujon-meal.jpeg";
import donerWrapMealImage from "../assets/doner-wrap-meal.jpeg";
import chickenFilletBurgerMealImage from "../assets/fillet-burger-meal.jpeg";
import quarterPounderMealImage from "../assets/quarter-pounder-meal.jpeg";
import veggieBurgerMealImage from "../assets/veggie-burger-meal.jpeg";
import zingerBurgerMealImage from "../assets/zinger-burger-meal.jpeg";
import margaritaImage from "../assets/margarita.jpeg";
import pepperoniPlusImage from "../assets/pepperoni-plus.jpeg";
import chickenRoyalImage from "../assets/chicken-royal.jpeg";
import hawaiianImage from "../assets/hawaiian.jpeg";
import bbqChickenPizzaImage from "../assets/bbq-chicken-pizza.jpeg";
import veggieDelightImage from "../assets/veggie-delight.jpeg";
import mexicanPizzaImage from "../assets/mexican-pizza.jpeg";
import chickenGarlicDeluxeImage from "../assets/chicken-garlic-deluxe.jpeg";
import meatMadnessImage from "../assets/meat-madness.jpeg";
import hotShotPizzaSpicyImage from "../assets/hot-shot-pizza-spicy.jpeg";
import countryClassicImage from "../assets/country-classic.jpeg";
import chickenRocotoPizzaImage from "../assets/chicken-rocoto-pizza.jpeg";
import fishDeluxeImage from "../assets/fish-deluxe.jpeg";
import smokyBaconDeluxeImage from "../assets/smoky-bacon-deluxe.jpeg";
import cornerCrownImage from "../assets/corner-crown.jpeg";
import pizzaMealDeal10Image from "../assets/10-pizza-meal-deal.jpeg";
import pizzaMealDeal12Image from "../assets/12-pizza-meal-deal.jpeg";
import pizzaMealDeal14Image from "../assets/14-pizza-meal-deal.jpeg";
import spiceBoxImage from "../assets/spice-box.jpeg";
import sweetChilliChickenBoxImage from "../assets/sweet-chilli-chicken-box.jpeg";
import donerMeatBoxImage from "../assets/doner-meat-box.jpeg";
import curryChickenBoxImage from "../assets/curry-chicken-box.jpeg";
import hamBurgerImage from "../assets/ham-burger.jpeg";
import cheeseBurgerImage from "../assets/cheese-burger.jpeg";
import cheeseSaladBurgerImage from "../assets/cheese-salad-burger.jpeg";
import doubleCheeseBurgerImage from "../assets/double-cheese-burger.jpeg";
import quarterPounderCheeseImage from "../assets/quarter-pounder-cheese.jpeg";
import quarterPounderCheeseAndSaladImage from "../assets/quarter-pounder-cheese-and-salad.jpeg";
import halfPounderCheeseSaladImage from "../assets/half-pounder-cheese-salad.jpeg";
import donerBurgerImage from "../assets/doner-burger.jpeg";
import mexicanNachoBurgerImage from "../assets/mexican-nacho-burger.jpeg";
import theTruffleMushroomBurgerImage from "../assets/the-truffle-mushroom-burger.jpeg";
import chipsItemImage from "../assets/chips.jpeg";
import chilliChipsImage from "../assets/chilli-chips.jpeg";
import chilliCheeseChipsImage from "../assets/chilli-cheese-chips.jpeg";
import chipChilliGarlicCheeseSaladImage from "../assets/chip-chilli-garlic-cheese-salad.jpeg";
import veggieWrapImage from "../assets/veggie-wrap.jpeg";
import mixWrapImage from "../assets/mix-wrap.jpeg";
import chickenNuggets6PcsImage from "../assets/chicken-nuggets-6-pcs.jpeg";
import plainChickenGoujons5PcsImage from "../assets/plain-chicken-goujons-5-pcs.jpeg";
import sfChickenGoujons5PcsImage from "../assets/sf-chicken-goujons-5-pcs.jpeg";
import onionRings8PcsImage from "../assets/onion-rings-8-pcs.jpeg";
import chickenWings5PcsImage from "../assets/chicken-wings-5-pcs.jpeg";
import sausageImage from "../assets/sausage.jpeg";
import batteredSausageImage from "../assets/battered-sausage.jpeg";
import potatoWedgesImage from "../assets/potato-wedges.jpeg";
import popcornChicken6PcsImage from "../assets/popcorn-chicken-6-pcs.jpeg";
import garlicMushrooms8PcsImage from "../assets/garlic-mushrooms-8-pcs.jpeg";
import jalapeOBites6PcsImage from "../assets/jalape-o-bites-6-pcs.jpeg";
import fishFingers5PcsImage from "../assets/fish-fingers-5-pcs.jpeg";
import freshCodFilletImage from "../assets/fresh-cod-fillet.jpeg";
import freshCodWithChipsAndPortionOfSauceImage from "../assets/fresh-cod-with-chips-and-portion-of-sauce.jpeg";
import tenInchGarlicBreadImage from "../assets/10-inch-garlic-bread.jpeg";
import tenInchGarlicBreadCheeseImage from "../assets/10-inch-garlic-bread-cheese.jpeg";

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
  ...offerCategories, // promotional offers, see offers.js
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
  "chicken-chilli-wrap": chickenChilliWrapImage,
  "chicken-goujon-wrap": chickenGoujonWrapImage,
  "chicken-tikka-wrap": chickenTikkaWrapImage,
  "doner-wrap": donerWrapImage,
  "curry-cheese-bacon-chips": curryCheeseBaconChipsImage,
  "garlic-cheese-bacon-chips": garlicCheeseBaconChipsImage,
  "curry-cheese-chips": curryCheeseChipsImage,
  "taco-chips": tacoChipsImage,
  "curry-chips": curryChipsImage,
  "cheese-chips": cheeseChipsImage,
  "garlic-chips": garlicChipsImage,
  "garlic-cheese-chips": garlicCheeseChipsImage,
  "fish-burger": fishBurgerImage,
  "chicken-fillet-burger": chickenFilletBurgerImage,
  "butter-chicken-burger": butterChickenBurgerImage,
  "butter-beef-burger": butterBeefBurgerImage,
  "chicken-burger": chickenBurgerImage,
  "mexican-chicken-wrap": mexicanChickenWrapImage,
  "coke-can": cokeCanImage,
  "coke-zero-can": cokeZeroCanImage,
  "diet-coke-can": dietCokeCanImage,
  "fanta-orange-can": fantaOrangeCanImage,
  "fanta-lemon-can": fantaLemonCanImage,
  "7up-free-can": sevenUpFreeCanImage,
  "7up-can": sevenUpCanImage,
  "red-bull": redBullImage,
  "capri-sun": capriSunImage,
  "water": waterImage,
  "coke-1-5l": coke15LImage,
  "7up-1-5l": sevenUp15LImage,
  "diet-coke-1-5l": dietCoke15LImage,
  "kid-ham-burger": kidHamBurgerImage,
  "kid-chicken-nuggets": kidChickenNuggetsImage,
  "kid-fish-finger": kidFishFingerImage,
  "kid-sausage-box": kidSausageBoxImage,
  "deal-for-2": dealFor2Image,
  "family-meal-1": familyMeal1Image,
  "family-meal-2": familyMeal2Image,
  "veggie-burger": veggieBurgerImage,
  "zinger-burger": zingerBurgerImage,
  "chicken-wrap-meal": chickenwrapMealImage,
  "chicken-burger-meal": chickenBurgerMealImage,
  "chicken-goujon-meal": chickenGoujonMealImage,
  "doner-wrap-meal": donerWrapMealImage,
  "chicken-fillet-burger-meal": chickenFilletBurgerMealImage,
  "quarter-pounder-meal": quarterPounderMealImage,
  "veggie-burger-meal": veggieBurgerMealImage,
  "zinger-burger-meal": zingerBurgerMealImage,
  "margarita": margaritaImage,
  "pepperoni-plus": pepperoniPlusImage,
  "chicken-royal": chickenRoyalImage,
  "hawaiian": hawaiianImage,
  "bbq-chicken-pizza": bbqChickenPizzaImage,
  "veggie-delight": veggieDelightImage,
  "mexican-pizza": mexicanPizzaImage,
  "chicken-garlic-deluxe": chickenGarlicDeluxeImage,
  "meat-madness": meatMadnessImage,
  "hot-shot-pizza-spicy": hotShotPizzaSpicyImage,
  "country-classic": countryClassicImage,
  "chicken-rocoto-pizza": chickenRocotoPizzaImage,
  "fish-deluxe": fishDeluxeImage,
  "smoky-bacon-deluxe": smokyBaconDeluxeImage,
  "corner-crown": cornerCrownImage,
  "10-pizza-meal-deal": pizzaMealDeal10Image,
  "12-pizza-meal-deal": pizzaMealDeal12Image,
  "14-pizza-meal-deal": pizzaMealDeal14Image,
  "spice-box": spiceBoxImage,
  "sweet-chilli-chicken-box": sweetChilliChickenBoxImage,
  "doner-meat-box": donerMeatBoxImage,
  "curry-chicken-box": curryChickenBoxImage,
  "ham-burger": hamBurgerImage,
  "cheese-burger": cheeseBurgerImage,
  "cheese-salad-burger": cheeseSaladBurgerImage,
  "double-cheese-burger": doubleCheeseBurgerImage,
  "quarter-pounder-cheese": quarterPounderCheeseImage,
  "quarter-pounder-cheese-and-salad": quarterPounderCheeseAndSaladImage,
  "half-pounder-cheese-salad": halfPounderCheeseSaladImage,
  "doner-burger": donerBurgerImage,
  "mexican-nacho-burger": mexicanNachoBurgerImage,
  "the-truffle-mushroom-burger": theTruffleMushroomBurgerImage,
  "chips": chipsItemImage,
  "chilli-chips": chilliChipsImage,
  "chilli-cheese-chips": chilliCheeseChipsImage,
  "chip-chilli-garlic-cheese-salad": chipChilliGarlicCheeseSaladImage,
  "veggie-wrap": veggieWrapImage,
  "mix-wrap": mixWrapImage,
  "chicken-nuggets-6-pcs": chickenNuggets6PcsImage,
  "plain-chicken-goujons-5-pcs": plainChickenGoujons5PcsImage,
  "sf-chicken-goujons-5-pcs": sfChickenGoujons5PcsImage,
  "onion-rings-8-pcs": onionRings8PcsImage,
  "chicken-wings-5-pcs": chickenWings5PcsImage,
  sausage: sausageImage,
  "battered-sausage": batteredSausageImage,
  "potato-wedges": potatoWedgesImage,
  "popcorn-chicken-6-pcs": popcornChicken6PcsImage,
  "garlic-mushrooms-8-pcs": garlicMushrooms8PcsImage,
  "jalape-o-bites-6-pcs": jalapeOBites6PcsImage,
  "fish-fingers-5-pcs": fishFingers5PcsImage,
  "fresh-cod-fillet": freshCodFilletImage,
  "fresh-cod-with-chips-and-portion-of-sauce": freshCodWithChipsAndPortionOfSauceImage,
  "10-garlic-bread": tenInchGarlicBreadImage,
  "10-garlic-bread-cheese": tenInchGarlicBreadCheeseImage,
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
    { id: "cheese", name: "Cheese", priceDelta: CHEESE_PRICE, allergens: ["M"] },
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
      return item.id === "spice-box" ? [sauceGroup, addCheese] : [addCheese];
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
  "loaded-nacho-melt",
]);

export const menuItems = [
  ...offerItems,
  ...baseItems.map((item) => ({
    ...item,
    modifierGroups: choicesFor(item),
    bestseller: BESTSELLERS.has(item.id),
  })),
];

export const sortOptions = [
  { value: "menu", label: "Menu order" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

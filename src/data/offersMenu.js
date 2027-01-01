// Turns the promotional offers into a menu category and menu items.
import { offers, OFFERS_CATEGORY } from "./offers";
import { toppingsSource } from "./menuSource";
import { EXTRA_TOPPING_PRICE } from "./prices";
import mealDealsImage from "../assets/meal-deals.jpg";
import burgerDuoImage from "../assets/burger-promotional.png";
import pizzaDuoImage from "../assets/pizza-promotional.jpeg";

const CATEGORY_ID = "promotional-offers";
const images = { Burgers: burgerDuoImage, Pizzas: pizzaDuoImage };

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// One required pick (you get two of it). Option prices are shown as the total for both.
function choicesFor(offer) {
  const noun = offer.group.label.toLowerCase();
  const pick = {
    id: offer.group.id,
    title: `Choose your ${noun}`,
    label: offer.group.label,
    noun,
    type: "single",
    min: 1,
    max: 1,
    showPrices: true,
    options: offer.choices.map((choice) => ({
      id: slug(choice.name),
      name: choice.name,
      cartName: choice.lineName,
      priceDelta: choice.price - offer.price,
      allergens: choice.allergens,
    })),
  };
  if (!offer.extraToppings) return [pick];

  const toppings = {
    id: "extra-toppings",
    title: "Extra toppings on both pizzas",
    label: "Extra toppings on both",
    noun: "topping",
    type: "checklist",
    min: 0,
    max: 6,
    options: toppingsSource.map((topping) => ({
      id: slug(topping.name),
      name: topping.name,
      priceDelta: EXTRA_TOPPING_PRICE * 2,
      allergens: topping.allergens,
    })),
  };
  return [pick, toppings];
}

// Empty when no offer is active, so the menu shows no category.
export const offerCategories = offers.length
  ? [
      {
        id: CATEGORY_ID,
        name: OFFERS_CATEGORY,
        emoji: "🔥",
        tint: "bg-[#ffd9d4]",
        image: mealDealsImage,
      },
    ]
  : [];

export const offerItems = offers.map((offer) => ({
  id: slug(offer.name),
  categoryId: CATEGORY_ID,
  name: offer.name,
  description: offer.description,
  image: images[offer.from],
  price: offer.price,
  fromPrice: true,
  allergens: offer.allergens,
  modifierGroups: choicesFor(offer),
  bestseller: false,
}));

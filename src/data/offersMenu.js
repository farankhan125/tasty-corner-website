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

// Two picks, plus a separate optional topping list for each pizza.
function choicesFor(offer) {
  const noun = offer.group.label.toLowerCase();
  const pick = (number) => {
    const ordinal = number === 1 ? "1st" : "2nd";
    return {
      id: `${offer.group.id}-${number}`,
      title: `Choose your ${ordinal} ${noun}`,
      label: `${ordinal} ${offer.group.label.toLowerCase()}`,
      noun,
      type: "single",
      min: 1,
      max: 1,
      // the second burger only costs the difference over the first
      payDifferenceOver: number === 2 && offer.dearerOnly ? `${offer.group.id}-1` : undefined,
      halfPriceDearerOver: number === 2 && offer.halfPriceDearer ? `${offer.group.id}-1` : undefined,
      options: offer.choices.map((choice) => ({
        id: slug(choice.name),
        name: choice.name,
        cartName: `${ordinal}: ${choice.name}`, // what the cart, receipt and kitchen see
        priceDelta: number === 1 ? choice.extra1 : choice.extra2,
        shownPrice: number === 1 ? choice.single : choice.second,
        fullPrice: choice.single,
        allergens: choice.allergens,
      })),
    };
  };
  if (!offer.extraToppings) return [pick(1), pick(2)];

  const toppings = (number) => {
    const ordinal = number === 1 ? "1st" : "2nd";
    return {
      id: `extra-toppings-${number}`,
      title: `Extra toppings for the ${ordinal} ${noun}`,
      label: `${ordinal} ${noun} toppings`,
      noun: "topping",
      type: "checklist",
      min: 0,
      max: 6,
      options: toppingsSource.map((topping) => ({
        id: slug(topping.name),
        name: topping.name,
        cartName: `${ordinal} extra topping: ${topping.name}`,
        priceDelta: EXTRA_TOPPING_PRICE,
        allergens: topping.allergens,
      })),
    };
  };
  return [pick(1), toppings(1), pick(2), toppings(2)];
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

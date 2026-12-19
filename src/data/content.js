import { menuItems } from "./menu";

// All copy lives here so components stay clean.
// Real details: address, phone, opening hours and delivery rules. Samples (marked below): reviews and delivery apps.

export const siteConfig = {
  name: "The Tasty Corner",
};

export const navLinks = [
  { label: "Menu", href: "/menu" },
  { label: "Deals", href: "/#deals" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Contact", href: "/#contact" },
];

export const menuPageContent = {
  heading: "Our menu",
  text: "Made fresh to order. Choose delivery or collection at checkout.",
};

export const heroContent = {
  headline: "Hot, juicy & delivered fast",
  tagline:
    "Burgers, chicken, wraps and many more made fresh, ready for delivery or collection.",
  primaryCta: { label: "Order now", href: "/menu" },
  secondaryCta: { label: "See the menu", href: "/menu" },
  image: {
    src: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
    alt: "A stacked cheeseburger with lettuce and tomato",
  },
  badge: {
    top: "Voted best",
    main: "Burgers",
    bottom: "2026",
  },
};

export const marqueeItems = [
  "Delivery upto 10 km",
  "Collection available",
  "Pizzas, burgers & wraps",
  "Loaded boxes & chips",
  "Deals & Drinks",
];

export const bestSellersContent = {
  heading: "Our bestsellers",
  cta: { label: "See full menu", href: "/menu" },
  image: {
    src: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80",
    alt: "A burger served with a side of fries",
  },
  tag: "Our favourites",
};

// Derived from the menu: set `bestseller` for an item in data/menu.js (the BESTSELLERS list) to feature it here.
export const bestSellers = menuItems.filter((item) => item.bestseller);

export const deliveryPartnersContent = {
  heading: "Also order on",
};

// SAMPLE: replace each href with the restaurant's own page on that platform (or remove a partner).
// If you get an official logo later, add `logo: '/path/to/logo.svg'` and it replaces the styled text.
export const deliveryPartners = [
  {
    id: "just-eat",
    name: "Just Eat",
    href: "https://www.just-eat.ie",
    style: "display",
  },
  {
    id: "deliveroo",
    name: "Deliveroo",
    href: "https://deliveroo.ie",
    style: "sans",
  },
  {
    id: "uber-eats",
    name: "Uber Eats",
    href: "https://www.ubereats.com/ie",
    style: "italic",
  },
];

export const reviewsContent = {
  heading: "Don't just take our word for it",
  subline: "Delivery & Collection 7 Days a Week",
};

// SAMPLE reviews: replace with real customer reviews before launch. `rating` is out of 5.
export const reviews = [
  {
    id: "review-1",
    quote:
      "Ordered the Zinger Burger Meal and it arrived hot and on time. The chips were perfect.",
    name: "Aoife K.",
    area: "Powerstown",
    rating: 5,
  },
  {
    id: "review-2",
    quote:
      "The Spice Box is unreal. We get a Corner Crown pizza on the side every Friday night.",
    name: "Conor M.",
    area: "Marlfield",
    rating: 5,
  },
  {
    id: "review-3",
    quote:
      "Ordered online on the way over and it was ready the moment I walked in. Really handy.",
    name: "Niamh R.",
    area: "Clonmel",
    rating: 5,
  },
];

// `hours` is the single source of truth for both the table and the live open/closed tag.
// Days are 0 (Sunday) to 6 (Saturday). Times are 24-hour "HH:MM", in `timeZone`.
// A close time earlier than (or equal to) the open time means the restaurant closes at that time after midnight.
//
// Delivery rules (prices in cents): minimum order €10.00. Delivery is €3.00 up to 3 km, then €1.00 for each
// extra km, up to 10 km. There is no free-delivery amount.
const ADDRESS =
  "Hot Shots, Inner Relief Road, Knockauncourt/Powerstown Area, Clonmel, E91F7Y0";

export const visitContent = {
  heading: "Pick up or get it delivered",
  text: "Everything is made fresh to order. So collect from our counter or have it brought to your door.",
  timeZone: "Europe/Dublin",
  hours: [
    { label: "Mon – Thu", days: [1, 2, 3, 4], open: "16:00", close: "23:00" },
    { label: "Friday", days: [5], open: "16:00", close: "00:00" },
    { label: "Saturday", days: [6], open: "13:00", close: "00:00" },
    { label: "Sunday", days: [0], open: "13:00", close: "23:00" },
  ],
  delivery: {
    minOrder: 1000,
    baseFee: 300,
    baseKm: 3,
    extraPerKm: 100,
    maxKm: 10,
  },
  address: ADDRESS,
  phone: { display: "052 611 4006", href: "tel:+353526114006" },
  // TODO: SAMPLE values. Replace with the real WhatsApp number (in the link use the Irish code 353 and drop the
  // leading 0, e.g. 052 611 4006 becomes https://wa.me/3530526114006) and the real Facebook / Instagram pages.
  whatsapp: { display: "052 611 4006", href: "https://wa.me/3530526114006" },
  facebook: { href: "https://www.facebook.com/" },
  instagram: { href: "https://www.instagram.com/" },
  directionsHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`,
  image: {
    src: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=1200&q=80",
    alt: "Freshly made burgers ready to be packed",
  },
};

// Non-breaking spaces, so a phone number never wraps in the middle.
const keepTogether = (text) => text.replace(/ /g, "\u00A0");

// Footer content. Contact details come from `visitContent` above.
// Add real Instagram / Facebook / email links here (in `columns` and `socials`) when you have them.
export const footerContent = {
  tagline:
    "Fresh pizzas, burgers, wraps and loaded boxes in Clonmel, delivered to your door or ready to collect.",
  columns: [
    {
      title: "Order",
      links: [
        { label: "Menu", href: "/menu" },
        { label: "Deals", href: "/#deals" },
        { label: "Pizzas", href: "/menu" },
        { label: "Burgers", href: "/menu" },
      ],
    },
    {
      title: "Info",
      links: [
        { label: "Delivery area", href: "/#contact" },
        { label: "Opening hours", href: "/#contact" },
        { label: "Collection address", href: "/#contact" },
        {
          label: "Get directions",
          href: visitContent.directionsHref,
          external: true,
          icon: "pin",
        },
      ],
    },
    {
      title: "Contact",
      links: [
        { label: `Call`, href: visitContent.phone.href, icon: "phone" },
        {
          label: `WhatsApp`,
          href: visitContent.whatsapp.href,
          external: true,
          icon: "whatsapp",
        },
        {
          label: "Facebook",
          href: visitContent.facebook.href,
          external: true,
          icon: "facebook",
        },
        {
          label: "Instagram",
          href: visitContent.instagram.href,
          external: true,
          icon: "instagram",
        },
      ],
    },
  ],
  newsletter: {
    heading: "Get the weekly deals",
    placeholder: "your@email.com",
    button: "Sign up",
    success: "Thanks, you're on the list. Watch your inbox for deals.",
  },
  socials: [
    { id: "phone", label: "Call us", href: visitContent.phone.href },
    {
      id: "whatsapp",
      label: "WhatsApp",
      href: visitContent.whatsapp.href,
      external: true,
    },
    {
      id: "facebook",
      label: "Facebook",
      href: visitContent.facebook.href,
      external: true,
    },
    {
      id: "instagram",
      label: "Instagram",
      href: visitContent.instagram.href,
      external: true,
    },
  ],
  legal: [
    { label: "Privacy", href: "#" },
    { label: "Terms", href: "#" },
  ],
  copyright: `© ${new Date().getFullYear()} The Tasty Corner`,
  note: "Made fresh, delivered fast",
};

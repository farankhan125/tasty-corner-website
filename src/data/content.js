import { menuItems } from "./menu";

// All copy lives here so components stay clean.
// Real details: address, phone, opening hours and delivery rules. Samples (marked below): reviews and delivery apps.

export const siteConfig = {
  name: "The Tasty Corner",
};

// Navbar links.
//  - Deals opens the menu with the Meal Deals tab selected (?category=<category id from data/menu.js>).
//  - Location and Timings both scroll to the "Pick up or get it delivered" section (#contact).
//  - Contact scrolls to the very end of the footer, on whatever page the visitor is on (#footer).
export const navLinks = [
  { label: "Menu", href: "/menu" },
  { label: "Deals", href: "/menu" },
  { label: "Location", href: "/#contact" },
  { label: "Timings", href: "/#contact" },
  { label: "Contact", href: "#footer" },
];

export const menuPageContent = {
  heading: "Our menu",
  text: "Made fresh to order. Big flavours, loaded favourites, and something for every craving.",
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
    top: "All Food",
    main: "حلال",
    // bottom: "Menu",
  },
};

export const marqueeItems = [
  "Delivery upto 10 km",
  "Collection available",
  "Pizzas, burgers & wraps",
  "Loaded boxes & chips",
  "Deals & Drinks",
  "Nachos with sauce"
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
  facebook: { href: "https://www.facebook.com/profile.php?id=61597739510057" },
  tiktok: {
    href: "https://www.tiktok.com/@tastycornerclonmel",
  },
  directionsHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`,
  image: {
    src: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=1200&q=80",
    alt: "Freshly made burgers ready to be packed",
  },
};

export const footerContent = {
  tagline:
    "Fresh pizzas, burgers, wraps and loaded boxes in Clonmel, delivered to your door or ready to collect.",
  columns: [
    {
      title: "Order",
      links: [
        { label: "Menu", href: "/menu" },
        { label: "Deals", href: "/menu" },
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
          label: "Facebook",
          href: visitContent.facebook.href,
          external: true,
          icon: "facebook",
        },
        {
          label: "TikTok",
          href: visitContent.tiktok.href,
          external: true,
          icon: "tiktok",
        },
        ,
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
      id: "facebook",
      label: "Facebook",
      href: visitContent.facebook.href,
      external: true,
    },
    {
      id: "tiktok",
      label: "TikTok",
      href: visitContent.tiktok.href,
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

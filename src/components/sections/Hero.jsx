import { m, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrder } from '../../hooks/useOrder';
import { heroContent, marqueeItems, siteConfig, visitContent } from '../../data/content';
import { EASE_OUT, SPRING_POP, SPRING_SOFT, fadeUp, stagger } from '../../motion/tokens';
import { formatPrice } from '../../utils/formatPrice';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import FadeImage from '../ui/FadeImage';
import OpenStatusTag from '../ui/OpenStatusTag';
import Marquee from '../ui/Marquee';

// Photo by Mike (@omaha) on Unsplash, Unsplash License.
const bannerImage = {
  src: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=2400&q=80',
  alt: 'A burger with lettuce, served with fries',
};

// One tile of melted cheese; it repeats across the screen without stretching.
const cheeseDrip = 'M0 0H360V14H344Q336 14 336 22V31A9 9 0 0 1 318 31V22Q318 14 310 14H276Q268 14 268 22V51A11 11 0 0 1 246 51V22Q246 14 238 14H198Q190 14 190 22V23A7 7 0 0 1 176 23V22Q176 14 168 14H136Q128 14 128 22V38A12 12 0 0 1 104 38V22Q104 14 96 14H58Q50 14 50 22V28A8 8 0 0 1 34 28V22Q34 14 26 14H0Z';

const orderTypes = {
  delivery: { label: 'Delivery', icon: '🛵', time: '35–40 mins' },
  collection: { label: 'Collection', icon: '🛍️', time: '15–20 mins' },
};

// The card rises first, then its parts follow one after another.
const cardEnter = {
  hidden: { opacity: 0, y: 64 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE_OUT, delay: 0.25, ...stagger(0.1, 0.45).show.transition },
  },
};
const item = fadeUp(22, 0.6);

// Both versions share one grid cell, so switching never changes the size of anything around them.
function Swap({ active, options, className = '' }) {
  return (
    <span className={`grid ${className}`}>
      {Object.entries(options).map(([key, content]) => (
        <m.span
          key={key}
          className="block [grid-area:1/1]"
          aria-hidden={key !== active || undefined}
          inert={key !== active} // hidden versions can't be clicked or focused
          initial={false}
          animate={key === active ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
        >
          {content}
        </m.span>
      ))}
    </span>
  );
}

export default function Hero() {
  const { badge } = heroContent;
  const reduceMotion = useReducedMotion();
  const { address, delivery, hours, timeZone } = visitContent;
  const navigate = useNavigate();
  const { type, confirmed, setType, openOrderModal } = useOrder();
  const [preview, setPreview] = useState('collection');
  // Nothing is saved until the customer clicks, so a new visitor only sees Collection.
  const orderType = type ?? preview;
  const confirmedAddress = confirmed?.label;
  const confirmedLandmark = confirmed?.landmark;

  const chooseType = (value) => {
    setPreview(value);
    // Delivery without a confirmed address is shown, but not saved.
    setType(value === 'delivery' && !confirmed ? null : value);
  };

  const editAddress = () => openOrderModal('details');

  const needsAddress = orderType === 'delivery' && !confirmed;
  const selected = orderTypes[orderType];

  return (
    <section id="top" className="relative flex min-h-[calc(100svh-5.5rem)] flex-col">
      <h1 className="sr-only">Order from {siteConfig.name}</h1>

      {/* Everything above the marquee shares one photo background. */}
      <div className="relative isolate flex flex-1 flex-col overflow-hidden">
        <m.div
          className="absolute inset-0 -z-10"
          initial={reduceMotion ? false : { scale: 1.16 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: EASE_OUT }}
        >
          <FadeImage
            src={bannerImage.src}
            alt={bannerImage.alt}
            className="size-full object-cover object-[65%_center] sm:object-center"
          />
        </m.div>
        {/* Melted cheese that oozes down from the navbar once, as the page loads. */}
        <m.div
          className="pointer-events-none absolute inset-x-0 top-0 h-16 origin-top drop-shadow-[0_4px_5px_rgba(0,0,0,0.4)]"
          initial={reduceMotion ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.6, ease: EASE_OUT, delay: 0.3 }}
          aria-hidden="true"
        >
          <svg className="block size-full">
            <defs>
              <pattern id="hero-cheese-drip" width="360" height="128" patternUnits="userSpaceOnUse">
                <path d={cheeseDrip} fill="var(--color-brand-yellow)" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-cheese-drip)" />
          </svg>
        </m.div>

        {/* Keeps the top of the photo clear above the card. Below md it shares the free space equally with the spacer under the card. */}
        <div className="min-h-16 flex-1 md:min-h-80" />

        {/* Below md the top padding matches how far the stamp sticks out, so card + stamp are centred as one unit. */}
        <div className="mx-auto w-full max-w-7xl px-4 pt-[3.3rem] sm:px-8 sm:pt-[3.6rem] md:pb-10 md:pt-0">
          <m.div
            className="relative z-10 mx-2 rounded-2xl bg-cream p-4 text-cocoa shadow-2xl shadow-black/30 sm:mx-8 sm:p-6"
            variants={cardEnter}
            initial="hidden"
            animate="show"
          >
            {/* The halal stamp sits over the card's top-right corner. */}
            <m.div
              className="absolute -right-3 -top-16 sm:-right-8 sm:-top-[4.5rem]"
              initial={reduceMotion ? false : { scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ ...SPRING_POP, delay: 1.2 }}
            >
              <div className="scale-[0.8]">
                <Badge {...badge} className="border-4 border-brand-yellow" />
              </div>
            </m.div>

            <m.div variants={item} className="flex flex-wrap items-center gap-3">
              <fieldset className="w-full sm:w-auto">
                <legend className="sr-only">How would you like your order?</legend>
                <div className="relative grid grid-cols-2 rounded-full bg-cocoa/10 p-1">
                  <m.span
                    className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-brand-yellow shadow"
                    initial={false}
                    animate={{ x: orderType === 'collection' ? '100%' : '0%' }}
                    transition={SPRING_SOFT}
                    aria-hidden="true"
                  />
                  {Object.entries(orderTypes).map(([value, option]) => (
                    <label
                      key={value}
                      className="relative flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 font-bold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-red"
                    >
                      <input
                        type="radio"
                        name="heroOrderType" // separate from checkout's "orderType" radio group
                        value={value}
                        checked={orderType === value}
                        onChange={() => chooseType(value)}
                        onClick={() => chooseType(value)} // also saves a click on the side already shown
                        className="sr-only"
                      />
                      <m.span
                        aria-hidden="true"
                        initial={false}
                        animate={{ scale: orderType === value ? [1, 1.3, 1] : 1 }}
                        transition={{ duration: 0.4, ease: EASE_OUT }}
                      >
                        {option.icon}
                      </m.span>
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className="flex items-center gap-1 rounded-full border-2 border-cocoa/10 px-4 py-2 text-sm font-bold">
                <span aria-hidden="true">🕒</span>
                <span className="sr-only" aria-live="polite">{selected.time}</span>
                <span aria-hidden="true">
                  <Swap
                    active={orderType}
                    options={{ delivery: orderTypes.delivery.time, collection: orderTypes.collection.time }}
                  />
                </span>
              </p>
              {/* Below md the tag gets its own row at the top of the card. */}
              <div className="order-first flex w-full md:order-none md:w-auto">
                <OpenStatusTag hours={hours} timeZone={timeZone} />
              </div>
            </m.div>

            <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <m.div variants={item} className="min-w-0">
                <p className="font-display text-2xl uppercase">
                  <Swap active={orderType} options={{
                      delivery: confirmedAddress ? (
                        // Below md, Edit sits at the right of this heading.
                        <span className="flex items-center justify-between gap-3">
                          Delivering to
                          <button
                            type="button"
                            onClick={editAddress}
                            aria-haspopup="dialog"
                            className="px-1 font-sans text-sm font-bold text-brand-red underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red md:hidden"
                          >
                            Edit
                          </button>
                        </span>
                      ) : (
                        'Delivered to your door'
                      ),
                      collection: 'Collect from us',
                    }} />
                </p>
                <p className="mt-1 text-sm font-semibold text-cocoa/70">
                  <Swap
                    active={orderType}
                    options={{
                      delivery: confirmedAddress ? (
                        <>
                          <span className="break-words">{confirmedAddress}</span>
                          <button
                            type="button"
                            onClick={editAddress}
                            aria-haspopup="dialog"
                            className="ml-2 hidden font-bold text-brand-red md:inline underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
                          >
                            Edit
                          </button>
                          {confirmedLandmark && <span className="mt-1 block break-words">{confirmedLandmark}</span>}
                        </>
                      ) : (
                        `Get your favourites delivered to your door step. Delivery starts at ${formatPrice(delivery.baseFee)}, with a ${formatPrice(delivery.minOrder)} minimum order.`
                      ),
                      collection: address,
                    }}
                  />
                </p>
              </m.div>

              <m.div variants={item} className="flex shrink-0">
                <Button
                  // Delivery without an address asks for it first; otherwise this is a link to the menu.
                  {...(needsAddress
                    ? {
                        as: 'button',
                        type: 'button',
                        'aria-haspopup': 'dialog',
                        onClick: () => openOrderModal('details', () => navigate('/menu')),
                      }
                    : { href: '/menu', onClick: () => setType(orderType) })}
                  size="lg"
                  className="w-full sm:w-auto sm:min-w-72"
                >
                  <Swap active={orderType} className="text-center" options={{ delivery: 'Order for delivery', collection: 'Order for collection' }} />
                </Button>
              </m.div>
            </div>
          </m.div>
        </div>

        {/* Matches the spacer above on small screens, which centres the card. */}
        <div className="min-h-16 flex-1 md:hidden" />
      </div>

      <Marquee items={marqueeItems} />

    </section>
  );
}
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useAnimate } from "motion/react-mini";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { navLinks, siteConfig } from "../../data/content";
import { useCart } from "../../hooks/useCart";
import { useArrivalValue } from "../../hooks/useArrivalValue";
import { useCartDrawer } from "../../hooks/useCartDrawer";
import { useOrder } from "../../hooks/useOrder";
import { EASE_OUT, SPRING_POP, fadeUp, stagger } from "../../motion/tokens";
import Button from "../ui/Button";
import { CartIcon, CloseIcon, MenuIcon, UserIcon } from "../ui/icons";
import Logo from "../ui/Logo";
import SmartLink from "../ui/SmartLink";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow";

// Desktop links get an underline that draws in from the left.
const desktopLink = `relative font-bold uppercase tracking-wide text-cream transition-colors hover:text-brand-yellow after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-brand-yellow after:transition-transform after:duration-300 hover:after:scale-x-100 ${focusRing}`;
const mobileLink = `block py-4 font-bold uppercase tracking-wide text-cream transition-colors hover:text-brand-yellow ${focusRing}`;

// The cart icon wiggles whenever the item count goes up.
function CartIconBump({ count }) {
  const [scope, animate] = useAnimate();
  const reduceMotion = useReducedMotion();
  const previous = useRef(count);

  useEffect(() => {
    if (count > previous.current && !reduceMotion) {
      animate(
        scope.current,
        { scale: [1, 1.25, 1], rotate: [0, -14, 8, 0] },
        { duration: 0.55, ease: EASE_OUT },
      );
    }
    previous.current = count;
  }, [count, animate, scope, reduceMotion]);

  return (
    <span ref={scope} className="block">
      <CartIcon />
    </span>
  );
}

// The badge pops in; the number rolls like an odometer when it changes.
function CartBadge({ count }) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <m.span
          key="badge"
          aria-hidden="true"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          transition={SPRING_POP}
          className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center overflow-hidden rounded-full bg-brand-yellow px-1 text-xs font-bold leading-none text-cocoa ring-2 ring-brand-red"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={count}
              className="block"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
            >
              {count > 99 ? "99+" : count}
            </m.span>
          </AnimatePresence>
        </m.span>
      )}
    </AnimatePresence>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { itemCount } = useCart();
  const shownCount = useArrivalValue(itemCount); // changes when a flying item lands
  const { open: openCart } = useCartDrawer();
  const { requireOrderType } = useOrder();
  const navigate = useNavigate();

  const handleOrderNow = () => {
    setOpen(false);
    // Asks for delivery or collection only if neither has been chosen yet.
    requireOrderType(() => navigate("/menu"));
  };

  return (
    <header className="relative z-20 bg-brand-red">
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8"
        aria-label="Main"
      >
        <SmartLink
          href="/"
          className="shrink-0"
          aria-label={`${siteConfig.name} home`}
        >
          <Logo className="h-14 w-auto transition-transform duration-300 ease-out hover:scale-105 sm:h-16" />
        </SmartLink>

        <ul className="hidden items-center gap-9 text-sm lg:flex">
          {navLinks.map((link) => (
            <li key={link.label}>
              <SmartLink href={link.href} className={desktopLink}>
                {link.label}
              </SmartLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          <SmartLink
            href="/login"
            onClick={() => setOpen(false)}
            className="rounded-md p-1.5 text-cream transition-colors hover:text-brand-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-yellow"
            aria-label="Your account"
          >
            <UserIcon />
          </SmartLink>

          <button
            type="button"
            onClick={openCart}
            data-cart-target="navbar"
            aria-haspopup="dialog"
            className="relative rounded-md p-1.5 text-cream transition-colors hover:text-brand-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-yellow"
            aria-label={`Open cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
          >
            <CartIconBump count={shownCount} />
            <CartBadge count={shownCount} />
          </button>

          <div className="hidden lg:inline-flex">
            <Button as="button" type="button" onClick={handleOrderNow} aria-haspopup="dialog">
              Order now
            </Button>
          </div>

          <button
            type="button"
            className="rounded-md p-1 text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-yellow lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <m.span
                key={open ? "close" : "open"}
                className="block"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {open ? <CloseIcon /> : <MenuIcon />}
              </m.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="absolute inset-x-0 top-full bg-maroon px-5 pb-6 pt-2 shadow-xl lg:hidden"
          >
            <m.ul
              className="flex flex-col"
              initial="hidden"
              animate="show"
              variants={stagger(0.05, 0.05)}
            >
              {navLinks.map((link) => (
                <m.li
                  key={link.label}
                  variants={fadeUp(10, 0.35)}
                  className="border-b border-cream/15"
                >
                  <SmartLink
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={mobileLink}
                  >
                    {link.label}
                  </SmartLink>
                </m.li>
              ))}
            </m.ul>
            <Button
              as="button"
              type="button"
              onClick={handleOrderNow}
              aria-haspopup="dialog"
              className="mt-5 w-full sm:hidden"
            >
              Order now
            </Button>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import burger from '../../assets/burger-promotional.png';
import pizza from '../../assets/pizza-promotional.jpeg';
import { EASE_OUT } from '../../motion/tokens';

const DEALS = [
  { src: pizza, alt: 'Buy one 12 inch pizza and get the second 50% off', from: -1 },
  { src: burger, alt: 'Buy any burger and get a second of the same type free', from: 1 },
];
const NO_PROMO = ['/checkout', '/order/success']; // never interrupt someone who is paying

// Shown once each time the site loads, after both pictures are ready.
export default function PromoModal() {
  const dialog = useRef(null);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(() => !NO_PROMO.includes(window.location.pathname));

  useEffect(() => {
    if (!mounted) return undefined;
    let current = true;
    const ready = DEALS.map(({ src }) => Object.assign(new Image(), { src }).decode());
    Promise.all(ready).then(
      () => {
        if (!current) return;
        dialog.current.showModal();
        setOpen(true);
      },
      () => current && setMounted(false), // a missing picture: skip the pop-up
    );
    return () => {
      current = false;
    };
  }, [mounted]);

  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!mounted) return null;

  const close = () => setOpen(false);
  const choose = () => {
    close();
    navigate('/menu?category=promotional-offers');
  };

  return (
    <dialog ref={dialog} aria-label="Today’s offers"
      onCancel={(event) => { event.preventDefault(); close(); }}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent">
      <AnimatePresence onExitComplete={() => setMounted(false)}>
        {open && (
          <m.div key="promo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={(event) => event.target === event.currentTarget && close()}
            className="relative flex h-full flex-col items-center justify-center gap-3 bg-black/80 px-4 pb-4 pt-16 backdrop-blur-sm md:flex-row md:gap-6">
            <button type="button" onClick={close} aria-label="Close offers" autoFocus
              className="absolute right-4 top-3 grid size-11 place-items-center rounded-full bg-brand-yellow text-cocoa shadow-lg transition hover:rotate-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="size-5">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            {DEALS.map(({ src, alt, from }, i) => (
              <m.button key={src} type="button" onClick={choose}
                initial={{ x: `${from * 110}vw`, rotate: from * 6 }} animate={{ x: 0, rotate: 0 }}
                exit={{ x: `${from * 110}vw`, transition: { duration: 0.25 } }}
                transition={{ duration: 0.7, delay: 0.15 + i * 0.15, ease: EASE_OUT }}
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}
                className="aspect-square w-[min(92vw,calc((100dvh-6rem)/2))] shrink-0 overflow-hidden rounded-2xl shadow-2xl ring-4 ring-brand-yellow md:w-[min(44vw,80dvh,36rem)]">
                <img src={src} alt={alt} className="size-full object-cover" />
              </m.button>
            ))}
          </m.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}

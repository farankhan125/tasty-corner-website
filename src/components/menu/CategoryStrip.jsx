import { m } from 'motion/react';
import { useEffect, useRef } from 'react';
import { EASE_OUT, SPRING_SOFT } from '../../motion/tokens';
import { ChevronLeftIcon, ChevronRightIcon } from '../ui/icons';

const ALL = { id: 'all', name: 'All', emoji: '🍽️', tint: 'bg-white' };

const arrowStyles =
  'grid size-9 place-items-center rounded-full border border-cocoa/20 bg-white text-cocoa transition-colors hover:border-brand-red hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red';

export default function CategoryStrip({ categories, activeId, onSelect }) {
  const scroller = useRef(null);
  // Brings the selected category into view in the sideways list (matters on phones).
  useEffect(() => {
    const list = scroller.current;
    const button = list?.querySelector('[aria-pressed="true"]');
    if (!button) return;
    const box = list.getBoundingClientRect();
    const item = button.getBoundingClientRect();
    list.scrollBy({ left: item.left + item.width / 2 - (box.left + box.width / 2), behavior: 'smooth' });
  }, [activeId]);

  const scrollByPage = (direction) =>
    scroller.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });

  return (
    <m.nav
      aria-label="Menu categories"
      className="sticky top-0 z-10 border-b border-cocoa/10 bg-cream/95 backdrop-blur"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3 sm:px-8">
        <ul
          ref={scroller}
          className="flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto py-2 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
        >
          {[ALL, ...categories].map((category, index) => {
            const active = category.id === activeId;
            return (
              <m.li
                key={category.id}
                className="shrink-0 snap-start"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.1 + index * 0.05 }}
              >
                <button
                  type="button"
                  onClick={() => onSelect(category.id)}
                  aria-pressed={active}
                  className="group flex w-20 flex-col items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red sm:w-24"
                >
                  <span
                    className={`relative grid size-14 place-items-center rounded-full text-2xl transition-transform duration-300 ease-out group-active:scale-95 sm:size-16 sm:text-3xl ${category.tint} ${
                      active ? '' : 'group-hover:scale-105'
                    }`}
                    aria-hidden="true"
                  >
                    {/* One shared ring that slides from the old category to the new one. */}
                    {active && (
                      <m.span
                        layoutId="category-ring"
                        className="pointer-events-none absolute -inset-[6px] rounded-full border-4 border-brand-red"
                        transition={SPRING_SOFT}
                      />
                    )}
                    {category.emoji}
                  </span>
                  <span
                    className={`text-center text-xs font-semibold leading-tight transition-colors duration-200 sm:text-sm ${
                      active ? 'font-bold text-brand-red' : 'text-cocoa'
                    }`}
                  >
                    {category.name}
                  </span>
                </button>
              </m.li>
            );
          })}
        </ul>

        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => scrollByPage(-1)} aria-label="Scroll categories left" className={arrowStyles}>
            <ChevronLeftIcon className="size-4" />
          </button>
          <button type="button" onClick={() => scrollByPage(1)} aria-label="Scroll categories right" className={arrowStyles}>
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
      </div>
    </m.nav>
  );
}
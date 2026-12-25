import { AnimatePresence, m } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import CategoryStrip from '../components/menu/CategoryStrip';
import MenuCard from '../components/menu/MenuCard';
import SortSelect from '../components/menu/SortSelect';
import PageHeader from '../components/ui/PageHeader';
import { CloseIcon, SearchIcon } from '../components/ui/icons';
import { menuPageContent } from '../data/content';
import { categoriesById, menuCategories, menuItems } from '../data/menu';
import AnimatedNumber from '../motion/AnimatedNumber';
import MaxMotion from '../motion/MaxMotion';
import { EASE_OUT, SPRING_SOFT } from '../motion/tokens';

const sorters = {
  menu: null, // the menu's own order (already how menuItems is ordered)
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

const matches = (item, query) =>
  item.name.toLowerCase().includes(query) ||
  (item.description ?? '').toLowerCase().includes(query) ||
  categoriesById[item.categoryId].name.toLowerCase().includes(query);

export default function MenuPage() {
  // Links such as /menu?category=pizzas open on that category.
  const { key, search } = useLocation();
  const requested = new URLSearchParams(search).get('category');
  const linked = Object.hasOwn(categoriesById, requested) ? requested : 'all';

  const [activeCategory, setActiveCategory] = useState(linked);
  const [sort, setSort] = useState('menu');
  const [query, setQuery] = useState('');

  // Follow a link clicked while already on the menu, even the same one twice.
  const [seenKey, setSeenKey] = useState(key);
  if (key !== seenKey) {
    setSeenKey(key);
    setActiveCategory(linked);
    setQuery('');
  }
  useEffect(() => {
    if (linked !== 'all') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [key, linked]);

  // For the first second the page is still fading in, so the first cards wait a little before sliding.
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setIntro(false), 1200);
    return () => clearTimeout(id);
  }, []);

  // `entries` is what gets drawn: cards, plus category headings in the grouped "All" view.
  const { items, entries } = useMemo(() => {
    const search = query.trim().toLowerCase();
    let list = menuItems.filter(
      (item) => (activeCategory === 'all' || item.categoryId === activeCategory) && (!search || matches(item, search)),
    );

    const grouped = activeCategory === 'all' && sort === 'menu' && !search;
    if (!grouped) {
      if (sorters[sort]) list = [...list].sort(sorters[sort]);
      return { items: list, entries: list.map((item) => ({ kind: 'item', key: item.id, item })) };
    }

    const result = [];
    for (const category of menuCategories) {
      const inCategory = list.filter((item) => item.categoryId === category.id);
      if (inCategory.length === 0) continue;
      result.push({ kind: 'heading', key: `heading-${category.id}`, category, count: inCategory.length });
      inCategory.forEach((item) => result.push({ kind: 'item', key: item.id, item }));
    }
    return { items: list, entries: result };
  }, [activeCategory, sort, query]);

  const count = items.length;
  const countLabel = `menu ${count === 1 ? 'item' : 'items'}`;

  return (
    <>
      <PageHeader title={menuPageContent.heading} text={menuPageContent.text} />

      <div className="bg-cream text-cocoa">
        {/* MaxMotion adds the layout animations (sliding ring, cards gliding to new positions). */}
        <MaxMotion>
          <CategoryStrip categories={menuCategories} activeId={activeCategory} onSelect={setActiveCategory} />

          <div className="mx-auto min-h-[60vh] max-w-7xl px-5 pb-20 pt-8 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-bold">
                <span className="sr-only" aria-live="polite">
                  {count} {countLabel}
                </span>
                <span aria-hidden="true">
                  <AnimatedNumber value={count} duration={350} /> {countLabel}
                </span>
              </p>

              <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
                <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                  <label htmlFor="menu-search" className="sr-only">
                    Search the menu
                  </label>
                  <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-cocoa/60" />
                  <input
                    id="menu-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search Item"
                    autoComplete="off"
                    className="w-full appearance-none rounded-full border border-cocoa/15 bg-white py-2.5 pl-11 pr-10 text-base font-semibold text-cocoa transition-colors placeholder:font-normal placeholder:text-cocoa/50 hover:border-cocoa/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red [&::-webkit-search-cancel-button]:hidden"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-cocoa/60 transition-colors hover:bg-cocoa/10 hover:text-brand-red focus-visible:outline-2 focus-visible:outline-brand-red"
                    >
                      <CloseIcon className="size-4" />
                    </button>
                  )}
                </div>
                <SortSelect value={sort} onChange={setSort} />
              </div>
            </div>

            {count === 0 ? (
              <m.div
                key="empty"
                className="mt-16 text-center"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
              >
                <p className="font-display text-3xl uppercase text-brand-red">Nothing found</p>
                <p className="mt-2 text-cocoa/70">
                  No items match &ldquo;{query.trim()}&rdquo;
                  {activeCategory !== 'all' ? ` in ${categoriesById[activeCategory].name}` : ''}.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-cream transition-colors hover:bg-[#c43328] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
                  >
                    Clear search
                  </button>
                  {activeCategory !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setActiveCategory('all')}
                      className="rounded-full bg-maroon px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-cream transition-colors hover:bg-[#702016] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
                    >
                      Search all categories
                    </button>
                  )}
                </div>
              </m.div>
            ) : (
              <ul className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {entries.map((entry, index) => (
                    <m.li
                      key={entry.key}
                      layout="position"
                      className={entry.kind === 'heading' ? 'col-span-full pt-6 first:pt-0' : undefined}
                      initial={{ opacity: 0, y: 36, scale: entry.kind === 'heading' ? 1 : 0.95 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: entry.kind === 'heading' ? 0.6 : 0.15 }}
                      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
                      transition={{
                        layout: SPRING_SOFT,
                        // each card slides in as it scrolls into view, staggered across its row
                        default: { duration: 0.7, ease: EASE_OUT, delay: (intro ? 0.35 : 0) + (index % 4) * 0.07 },
                      }}
                    >
                      {entry.kind === 'heading' ? (
                        <h2 className="flex flex-wrap items-baseline gap-x-3 border-b border-cocoa/10 pb-2 font-display text-3xl uppercase text-brand-red sm:text-4xl">
                          <span aria-hidden="true">{entry.category.emoji}</span>
                          {entry.category.name}
                          <span className="font-sans text-sm font-semibold normal-case text-cocoa/55">
                            {entry.count} {entry.count === 1 ? 'item' : 'items'}
                          </span>
                        </h2>
                      ) : (
                        <MenuCard item={entry.item} category={categoriesById[entry.item.categoryId]} />
                      )}
                    </m.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </MaxMotion>
      </div>
    </>
  );
}
import { m } from 'motion/react';
import { useMemo, useState } from 'react';
import { allergenLabels, categoriesById } from '../../data/menu';
import { useCart } from '../../hooks/useCart';
import { useFlyToCart } from '../../hooks/useFlyToCart';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useModalDialog } from '../../hooks/useModalDialog';
import { getShopStatus, useShopStatus } from '../../hooks/useShopStatus';
import AnimatedNumber from '../../motion/AnimatedNumber';
import TextSwap from '../../motion/TextSwap';
import { EASE_OUT, SPRING_SOFT, stagger } from '../../motion/tokens';
import { formatItemPrice, formatPrice } from '../../utils/formatPrice';
import {
  buildModifiers,
  priceForSelection,
  countSelected,
  missingMessage,
  modifiersTotal,
  resolveGroups,
} from '../../utils/modifiers';
import { closedMessage } from '../../utils/openingHours';
import Button from '../ui/Button';
import ItemPhoto from '../ui/ItemPhoto';
import { CloseIcon } from '../ui/icons';
import ModifierGroup from './ModifierGroup';

// selection shape: { [groupId]: { [optionId]: quantity } }
function initialSelection(groups) {
  return Object.fromEntries(
    groups.map((group) => [
      group.id,
      Object.fromEntries(group.options.filter((option) => option.default).map((option) => [option.id, 1])),
    ]),
  );
}

// Phones get a bottom sheet that slides up; larger screens get a dialog that fades and scales in.
const sheet = { from: { y: '100%' }, open: { y: 0 }, exit: { y: '100%' } };
const dialog = {
  from: { opacity: 0, scale: 0.96, y: 16 },
  open: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: 10 },
};

export default function ModifierModal({ item, onAdded, onClose }) {
  const { addItem } = useCart();
  const fly = useFlyToCart();
  const shop = useShopStatus();
  const isDesktop = useMediaQuery('(min-width: 40rem)');
  const { closing, requestClose, dialogProps, handleAnimationComplete } = useModalDialog(onClose);
  // Required choices come first, optional extras after them.
  const groups = useMemo(
    () => [...resolveGroups(item)].sort((a, b) => Number(a.min === 0) - Number(b.min === 0)),
    [item],
  );
  const [selection, setSelection] = useState(() => initialSelection(groups));

  const selectSingle = (group, option) =>
    setSelection((current) => {
      const isOn = (current[group.id]?.[option.id] ?? 0) > 0;
      if (isOn) return group.min > 0 ? current : { ...current, [group.id]: {} };
      return { ...current, [group.id]: { [option.id]: 1 } };
    });

  const changeQuantity = (group, option, change) =>
    setSelection((current) => {
      const chosen = current[group.id] ?? {};
      const next = (chosen[option.id] ?? 0) + change;
      if (next < 0 || (change > 0 && countSelected(chosen) >= group.max)) return current;
      const updated = { ...chosen, [option.id]: next };
      if (next === 0) delete updated[option.id];
      return { ...current, [group.id]: updated };
    });

  // Checklist groups: tick up to `max` different options.
  const toggleCheck = (group, option) =>
    setSelection((current) => {
      const chosen = current[group.id] ?? {};
      if (chosen[option.id]) {
        const { [option.id]: _removed, ...rest } = chosen;
        return { ...current, [group.id]: rest };
      }
      if (countSelected(chosen) >= group.max) return current;
      return { ...current, [group.id]: { ...chosen, [option.id]: 1 } };
    });

  const firstIncomplete = groups.find((group) => countSelected(selection[group.id]) < group.min);
  const pricedGroups = priceForSelection(groups, selection);
  const modifiers = buildModifiers(pricedGroups, selection);
  const total = item.price + modifiersTotal(modifiers);

  const handleAdd = (event) => {
    if (firstIncomplete || closing || !getShopStatus().isOpen) return;
    addItem(item, modifiers);
    onAdded?.();
    fly(event.currentTarget, item, { delay: 0.25 }); // starts once the pop-up has left the screen
    requestClose();
  };

  const states = isDesktop ? dialog : sheet;

  return (
    <m.dialog
      {...dialogProps}
      aria-labelledby="modifier-title"
      initial={states.from}
      animate={closing ? states.exit : states.open}
      transition={closing ? { duration: 0.22, ease: [0.4, 0, 1, 1] } : isDesktop ? { duration: 0.4, ease: EASE_OUT } : SPRING_SOFT}
      onAnimationComplete={handleAnimationComplete}
      className="modifier-dialog fixed inset-x-0 bottom-0 top-auto m-0 max-h-none w-full max-w-none overflow-clip rounded-t-3xl bg-cream p-0 text-cocoa shadow-2xl backdrop:bg-cocoa/60 backdrop:backdrop-blur-[2px] sm:inset-0 sm:m-auto sm:h-fit sm:max-w-lg sm:rounded-3xl"
    >
      <div className="relative flex max-h-[92svh] flex-col sm:max-h-[86svh]">
        <m.button
          type="button"
          onClick={requestClose}
          aria-label="Close"
          whileTap={{ scale: 0.88 }}
          className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-white/95 text-cocoa shadow-md transition-colors hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
        >
          <CloseIcon className="size-5" />
        </m.button>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          <ItemPhoto item={item} category={categoriesById[item.categoryId]} className="h-44 w-full sm:h-48" />

          <div className="px-5 pb-6 pt-5">
            <div className="flex items-start justify-between gap-4">
              <h2 id="modifier-title" className="font-display text-3xl uppercase leading-none text-brand-red">
                {item.name}
              </h2>
              <span className="rounded-md bg-brand-red px-2.5 py-1 font-display text-lg leading-none text-cream">
                {formatItemPrice(item)}
              </span>
            </div>
            <p className="mt-2 text-sm leading-snug text-cocoa/75">{item.description}</p>

            {/* the option groups rise in one after another when the pop-up opens */}
            <m.div className="mt-6 space-y-7" initial="hidden" animate="show" variants={stagger(0.07, 0.15)}>
              {pricedGroups.map((group) => (
                <ModifierGroup
                  key={group.id}
                  group={group}
                  basePrice={item.price}
                  chosen={selection[group.id] ?? {}}
                  onSelect={selectSingle}
                  onToggle={toggleCheck}
                  onChange={changeQuantity}
                />
              ))}
            </m.div>

            {item.allergens.length > 0 && (
              <div className="mt-7 rounded-xl bg-white px-4 py-3 text-sm">
                <p className="font-bold">Allergens</p>
                <p className="mt-1 leading-snug text-cocoa/75">{allergenLabels(item.allergens).join(', ')}</p>
                {groups.length > 0 && (
                  <p className="mt-2 text-xs leading-snug text-cocoa/60">
                    Toppings, sides and extras you choose may add others, shown under each option.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4 border-t border-cocoa/10 bg-cream px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-cocoa/60">Total</p>
            <p className="font-display text-2xl leading-none">
              <AnimatedNumber value={total} format={formatPrice} />
            </p>
          </div>
          <Button
            as="button"
            type="button"
            size="lg"
            onClick={handleAdd}
            disabled={!shop.isOpen || Boolean(firstIncomplete)}
            className="flex-1"
          >
            <TextSwap
              id={!shop.isOpen ? 'closed' : firstIncomplete ? `${firstIncomplete.id}-${countSelected(selection[firstIncomplete.id])}` : 'ready'}
            >
              {!shop.isOpen
                ? closedMessage(shop)
                : firstIncomplete
                ? missingMessage(firstIncomplete, countSelected(selection[firstIncomplete.id]))
                : 'Add to cart'}
            </TextSwap>
          </Button>
        </div>
      </div>
    </m.dialog>
  );
}
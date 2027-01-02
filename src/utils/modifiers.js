import { menuItems } from '../data/menu';

export const hasModifiers = (item) => Boolean(item.modifierGroups?.length);

// Turns `fromItems` / `fromCategory` groups into real option lists.
export function resolveGroups(item) {
  const toOption = (candidate, group) => ({
    id: candidate.id,
    name: candidate.optionName ?? candidate.name,
    priceDelta: group.upcharges?.[candidate.id] ?? 0,
    allergens: candidate.allergens,
  });

  return item.modifierGroups.map((group) => {
    if (group.options) return group;
    const candidates = group.fromItems
      ? group.fromItems.map((id) => menuItems.find((candidate) => candidate.id === id)).filter(Boolean)
      : menuItems.filter((candidate) => candidate.categoryId === group.fromCategory && candidate.id !== item.id);
    return { ...group, options: candidates.map((candidate) => toOption(candidate, group)) };
  });
}

// For a "pay the dearer one" pick: each option costs only what it adds over the first pick.
export function priceForSelection(groups, selection) {
  let adjusted = groups.map((group) => {
    if (!group.payDifferenceOver) return group;
    const first = groups.find((g) => g.id === group.payDifferenceOver);
    const chosen = first.options.find((option) => (selection[first.id]?.[option.id] ?? 0) > 0);
    if (!chosen) return group;
    return {
      ...group,
      options: group.options.map((option) => {
        const priceDelta = Math.max(0, option.priceDelta - chosen.priceDelta);
        return { ...option, priceDelta, shownPrice: undefined, freeText: priceDelta ? undefined : 'Free' };
      }),
    };
  });

  const halfDearer = adjusted.find((group) => group.halfPriceDearerOver);
  if (halfDearer) {
    const first = adjusted.find((group) => group.id === halfDearer.halfPriceDearerOver);
    const chosenFirst = first?.options.find((option) => (selection[first.id]?.[option.id] ?? 0) > 0);
    const chosenSecond = halfDearer.options.find((option) => (selection[halfDearer.id]?.[option.id] ?? 0) > 0);
    if (chosenFirst && chosenSecond) {
      const cheapest = Math.min(...adjusted.flatMap((group) =>
        group.options.flatMap((option) => Number.isInteger(option.fullPrice) ? [option.fullPrice] : []),
      ).filter(Boolean));

      if (Number.isInteger(cheapest)) {
        const firstFull = chosenFirst.fullPrice;
        const secondFull = chosenSecond.fullPrice;
        const firstExpensive = firstFull >= secondFull;

        adjusted = adjusted.map((group) => {
          if (group.id === first.id) {
            return {
              ...group,
              options: group.options.map((option) =>
                option.id === chosenFirst.id
                  ? {
                      ...option,
                      priceDelta: firstExpensive
                        ? Math.round((option.fullPrice - cheapest) * 0.5)
                        : option.fullPrice - cheapest,
                      shownPrice: firstExpensive
                        ? Math.round(option.fullPrice * 0.5)
                        : option.fullPrice,
                    }
                  : option,
              ),
            };
          }
          if (group.id === halfDearer.id) {
            return {
              ...group,
              options: group.options.map((option) =>
                option.id === chosenSecond.id
                  ? {
                      ...option,
                      priceDelta: firstExpensive
                        ? option.fullPrice - cheapest
                        : Math.round((option.fullPrice - cheapest) * 0.5),
                      shownPrice: firstExpensive
                        ? option.fullPrice
                        : Math.round(option.fullPrice * 0.5),
                    }
                  : option,
              ),
            };
          }
          return group;
        });
      }
    }
  }

  return adjusted;
}

export const countSelected = (chosen = {}) => Object.values(chosen).reduce((sum, qty) => sum + qty, 0);

// Short helper line under a group heading: "Choose 2", "Choose up to 3"
export function groupInstruction(group) {
  if (group.min === group.max) return `Choose ${group.max}`;
  if (group.min === 0) return `Choose up to ${group.max}`;
  return `Choose ${group.min} to ${group.max}`;
}

// Text for the disabled Add button: "Choose a sauce", "Choose 2 more burgers"
export function missingMessage(group, count) {
  if (group.max === 1) return `Choose a ${group.noun}`;
  const remaining = group.min - count;
  return `Choose ${remaining} more ${group.noun}${remaining === 1 ? '' : 's'}`;
}

// Flat list saved on the cart line.
export function buildModifiers(groups, selection) {
  return groups.flatMap((group) =>
    group.options
      .filter((option) => (selection[group.id]?.[option.id] ?? 0) > 0)
      .map((option) => ({
        groupId: group.id,
        groupTitle: group.label ?? group.title,
        optionId: option.id,
        name: option.cartName ?? option.name,
        quantity: selection[group.id][option.id],
        priceDelta: option.priceDelta,
      })),
  );
}

export const modifiersTotal = (modifiers) =>
  modifiers.reduce((sum, modifier) => sum + modifier.priceDelta * modifier.quantity, 0);

// Groups a cart line's choices for display: [{ id, title, text: "2× Soft Drink, Lemonade" }]
export function formatModifiers(modifiers) {
  const groups = new Map();
  modifiers.forEach((modifier) => {
    if (!groups.has(modifier.groupId)) {
      groups.set(modifier.groupId, { id: modifier.groupId, title: modifier.groupTitle, names: [] });
    }
    groups
      .get(modifier.groupId)
      .names.push(modifier.quantity > 1 ? `${modifier.quantity}× ${modifier.name}` : modifier.name);
  });
  return [...groups.values()].map((group) => ({ id: group.id, title: group.title, text: group.names.join(', ') }));
}
import { menuItems } from '../data/menu';
import { buildModifiers, countSelected, resolveGroups } from './modifiers';

// Rebuilds a past order line from today's menu, so prices are current.
// Returns null if the item or one of its choices is no longer available.
export function rebuildLine(line) {
  const item = menuItems.find((candidate) => candidate.id === line.id);
  if (!item) return null;
  const groups = item.modifierGroups?.length ? resolveGroups(item) : [];

  const selection = {};
  for (const { groupId, optionId, quantity } of line.modifiers ?? []) {
    const group = groups.find((g) => g.id === groupId);
    if (!group?.options.some((option) => option.id === optionId)) return null;
    selection[groupId] = { ...selection[groupId], [optionId]: quantity };
  }
  const complete = groups.every((group) => {
    const count = countSelected(selection[group.id]);
    return count >= group.min && count <= group.max;
  });
  if (!complete) return null;

  return { item, modifiers: buildModifiers(groups, selection), quantity: line.qty };
}

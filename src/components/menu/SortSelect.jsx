import { sortOptions } from '../../data/menu';
import { ChevronDownIcon } from '../ui/icons';

export default function SortSelect({ value, onChange }) {
  return (
    <div className="relative">
      <label htmlFor="menu-sort" className="sr-only">
        Sort menu items
      </label>
      <select
        id="menu-sort"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-full border border-cocoa/15 bg-white py-2.5 pl-5 pr-11 text-sm font-semibold text-cocoa focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-cocoa" />
    </div>
  );
}
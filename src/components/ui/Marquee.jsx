// The phrases are repeated so that one group is always wider than the screen. Two identical
// groups sit side by side and each slides left by its own full width, so the loop has no gaps
// and no jump, even on very wide monitors.
const REPEATS = 3;
const SECONDS_PER_ITEM = 7; // keeps the scroll speed steady however many phrases there are

function Group({ items, hidden = false, duration }) {
  const repeated = Array.from({ length: REPEATS }, (_, copy) => items.map((item) => ({ item, copy }))).flat();

  return (
    <ul
      className="flex min-w-full shrink-0 animate-marquee items-center justify-around gap-8 pr-8 motion-reduce:animate-none"
      style={{ animationDuration: duration }}
      aria-hidden={hidden || undefined}
    >
      {repeated.map(({ item, copy }, index) => (
        <li
          key={`${item}-${index}`}
          className="flex items-center gap-8 whitespace-nowrap"
          aria-hidden={copy > 0 || undefined} // screen readers only need each phrase once
        >
          <span className="font-bold uppercase tracking-wide text-maroon">{item}</span>
          <span className="size-2.5 rounded-full bg-brand-red" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}

export default function Marquee({ items }) {
  const duration = `${items.length * REPEATS * SECONDS_PER_ITEM}s`;

  return (
    <div className="overflow-hidden bg-white py-3.5">
      <div className="flex">
        <Group items={items} duration={duration} />
        <Group items={items} duration={duration} hidden />
      </div>
    </div>
  );
}
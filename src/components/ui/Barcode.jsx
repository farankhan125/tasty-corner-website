// A decorative barcode drawn from the text, so every order number looks a little different.
// It is not a real scannable standard (Code 128, etc.).
export default function Barcode({ value, className = '' }) {
  const bars = [];
  let x = 0;
  const add = (width, dark) => {
    if (dark) bars.push({ x, width });
    x += width;
  };

  [2, 1, 2, 1].forEach((width, i) => add(width, i % 2 === 0)); // start guard
  [...value].forEach((char) => {
    const code = char.charCodeAt(0);
    for (let bit = 7; bit >= 0; bit -= 1) {
      add(((code >> bit) & 1) + 1, true); // bar: 1 or 2 wide depending on the bit
      add(1, false);
    }
    add(2, false);
  });
  [2, 1, 2].forEach((width, i) => add(width, i % 2 === 0)); // end guard

  return (
    <svg
      viewBox={`0 0 ${x} 40`}
      preserveAspectRatio="none"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} y="0" width={bar.width} height="40" />
      ))}
    </svg>
  );
}
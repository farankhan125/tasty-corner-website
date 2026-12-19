export default function Badge({ top, main, bottom, className = '' }) {
  return (
    <div
      className={`flex size-28 -rotate-12 flex-col items-center justify-center rounded-full bg-cream text-center text-maroon shadow-xl sm:size-36 ${className}`}
    >
      <span className="text-xs font-bold uppercase sm:text-sm">{top}</span>
      <span className="font-display text-2xl uppercase leading-none sm:text-3xl">{main}</span>
      <span className="text-xs font-bold sm:text-sm">{bottom}</span>
    </div>
  );
}
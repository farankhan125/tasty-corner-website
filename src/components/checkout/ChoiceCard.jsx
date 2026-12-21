import TextSwap from '../../motion/TextSwap';

// A radio option drawn as a card. The real input stays in the DOM for keyboard and screen readers.
export default function ChoiceCard({ name, value, checked, onChange, icon, title, text }) {
  return (
    <label className="group/choice relative flex cursor-pointer items-center gap-3 rounded-xl border-2 border-cocoa/10 bg-cream px-4 py-3.5 transition-[border-color,background-color,transform,scale] duration-200 hover:border-cocoa/25 active:scale-[0.99] has-[:checked]:border-brand-red has-[:checked]:bg-brand-red/5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-red">
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      {icon && (
        <span className="text-2xl" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-bold">
          <TextSwap id={title}>{title}</TextSwap>
        </span>
        {text && <span className="block text-sm text-cocoa/70">{text}</span>}
      </span>
      <span
        className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-cocoa/30 transition-colors duration-200 group-has-[:checked]/choice:border-brand-red group-has-[:checked]/choice:bg-brand-red"
        aria-hidden="true"
      >
        <span className="size-2 scale-0 rounded-full bg-cream opacity-0 transition-[transform,scale,opacity] duration-200 group-has-[:checked]/choice:scale-100 group-has-[:checked]/choice:opacity-100" />
      </span>
    </label>
  );
}
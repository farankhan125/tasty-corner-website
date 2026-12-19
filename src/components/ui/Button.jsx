import SmartLink from './SmartLink';

const variants = {
  primary: 'bg-brand-yellow text-cocoa hover:bg-[#ffd83d] focus-visible:outline-cream',
  dark: 'bg-maroon text-cream hover:bg-[#702016] focus-visible:outline-cream',
  red: 'bg-brand-red text-cream hover:bg-[#c43328] focus-visible:outline-maroon',
  light: 'bg-cream text-maroon hover:bg-white focus-visible:outline-brand-yellow',
};

const sizes = {
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
};

export default function Button({
  as: Tag = SmartLink,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  return (
    <Tag
      className={`inline-flex items-center justify-center rounded-full font-bold uppercase tracking-wide shadow-[0_3px_0_rgba(0,0,0,0.28)] transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_5px_0_rgba(0,0,0,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-[2px] active:shadow-[0_1px_0_rgba(0,0,0,0.28)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
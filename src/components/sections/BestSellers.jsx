import { bestSellers, bestSellersContent } from '../../data/content';
import AnimatedHeading from '../../motion/AnimatedHeading';
import { Reveal, RevealGroup } from '../../motion/Reveal';
import Button from '../ui/Button';
import FadeImage from '../ui/FadeImage';
import MenuItem from '../ui/MenuItem';

// One grid, placed differently per screen size:
//   phone/tablet: heading, photo, button, items (the button sits right above the items)
//   desktop:      heading + button on the first row, photo + items on the second
export default function BestSellers() {
  const { heading, cta, image, tag } = bestSellersContent;

  return (
    <section id="bestsellers" className="bg-cream text-cocoa">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-x-14 lg:gap-y-16">
          <AnimatedHeading
            text={heading}
            className="max-w-md font-display text-6xl uppercase leading-[0.95] text-brand-red sm:text-7xl lg:col-start-1 lg:row-start-1"
          />

          <Reveal
            from={{ opacity: 0, y: 50, scale: 0.96, rotate: 3 }}
            duration={1}
            className="relative mx-auto w-full max-w-md lg:col-start-1 lg:row-start-2 lg:max-w-none"
          >
            <FadeImage
              src={image.src}
              alt={image.alt}
              className="aspect-3/4 w-full -rotate-2 rounded-xl object-cover shadow-xl shadow-black/20"
            />
            <span className="absolute left-4 top-4 -rotate-2 rounded-full bg-brand-red px-3 py-1 text-xs font-bold uppercase tracking-wide text-cream">
              {tag}
            </span>
          </Reveal>

          <Reveal className="lg:col-start-2 lg:row-start-1 lg:self-end lg:justify-self-end">
            <Button href={cta.href} variant="dark">
              {cta.label}
            </Button>
          </Reveal>

          <RevealGroup
            as="ul"
            gap={0.07}
            className="grid content-start gap-x-10 gap-y-6 sm:grid-cols-2 lg:col-start-2 lg:row-start-2"
          >
            {bestSellers.map((item) => (
              <MenuItem key={item.id} item={item} />
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
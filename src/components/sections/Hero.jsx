import { m } from 'motion/react';
import { heroContent, marqueeItems } from '../../data/content';
import AnimatedHeading from '../../motion/AnimatedHeading';
import { EASE_OUT, SPRING_POP } from '../../motion/tokens';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import FadeImage from '../ui/FadeImage';
import Marquee from '../ui/Marquee';

const enter = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: EASE_OUT, delay },
});

// Load sequence: headline words rise, then the tagline, the buttons, the photo settles, the badge pops.
export default function Hero() {
  const { headline, tagline, primaryCta, secondaryCta, image, badge } = heroContent;

  return (
    <section id="top" className="flex min-h-[calc(100svh-5.5rem)] flex-col">
      <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-14 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:gap-10 lg:py-14">
        <div>
          <AnimatedHeading
            as="h1"
            inView={false}
            delay={0.1}
            text={headline}
            className="font-display text-6xl uppercase leading-[0.98] text-cream sm:text-7xl xl:text-8xl"
          />
          <m.p className="mt-6 max-w-md text-lg font-semibold leading-snug text-brand-yellow sm:text-xl" {...enter(0.55)}>
            {tagline}
          </m.p>
          <m.div className="mt-9 flex flex-wrap gap-4" {...enter(0.7)}>
            <Button href={primaryCta.href} variant="light" size="lg">
              {primaryCta.label}
            </Button>
            <Button href={secondaryCta.href} variant="dark" size="lg">
              {secondaryCta.label}
            </Button>
          </m.div>
        </div>

        <div className="relative mx-auto w-full max-w-xl pb-8 lg:max-w-none">
          {/* The photo's resting tilt comes from the CSS class; this only adds a little extra turn that settles. */}
          <m.div
            initial={{ opacity: 0, y: 60, rotate: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.3 }}
          >
            <FadeImage
              src={image.src}
              alt={image.alt}
              className="aspect-4/3 w-full rotate-3 rounded-3xl object-cover shadow-2xl shadow-black/40"
            />
          </m.div>
          <m.div
            className="absolute bottom-0 left-0 sm:-left-6"
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ ...SPRING_POP, delay: 1.1 }}
          >
            <Badge {...badge} />
          </m.div>
        </div>
      </div>

      <Marquee items={marqueeItems} />
    </section>
  );
}
import { m } from 'motion/react';
import AnimatedHeading from '../../motion/AnimatedHeading';
import { EASE_OUT } from '../../motion/tokens';

export default function PageHeader({ title, text }) {
  return (
    <section className="bg-brand-red" aria-labelledby="page-heading">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-6 sm:px-8 lg:pb-16">
        <AnimatedHeading
          as="h1"
          id="page-heading"
          inView={false}
          text={title}
          className="font-display text-6xl uppercase leading-[0.98] text-cream sm:text-7xl lg:text-8xl"
        />
        {text && (
          <m.p
            className="mt-4 max-w-lg text-lg font-semibold text-brand-yellow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.3 }}
          >
            {text}
          </m.p>
        )}
      </div>
    </section>
  );
}
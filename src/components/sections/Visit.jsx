import { m } from 'motion/react';
import { visitContent } from '../../data/content';
import AnimatedHeading from '../../motion/AnimatedHeading';
import { Reveal, RevealGroup, RevealItem } from '../../motion/Reveal';
import { EASE_OUT } from '../../motion/tokens';
import { formatRange } from '../../utils/openingHours';
import Button from '../ui/Button';
import FadeImage from '../ui/FadeImage';
import HoursRow from '../ui/HoursRow';
import OpenStatusTag from '../ui/OpenStatusTag';
import { PhoneIcon, PinIcon, WhatsAppIcon } from '../ui/icons';

const contactLink =
  'inline-flex items-center gap-2 transition-colors hover:text-brand-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow';

export default function Visit() {
  const { heading, text, timeZone, hours, delivery, address, phone, whatsapp, directionsHref, image } =
    visitContent;

  return (
    <section id="contact" aria-labelledby="visit-heading" className="grid border-t border-cream/15 bg-brand-red lg:grid-cols-2">
      <div className="px-5 py-14 sm:px-8 lg:px-12 lg:py-20 xl:px-20">
        <div className="max-w-xl lg:ml-auto">
          <AnimatedHeading
            id="visit-heading"
            text={heading}
            className="font-display text-5xl uppercase leading-[0.98] text-cream sm:text-6xl lg:text-7xl"
          />
          <Reveal as="p" delay={0.2} className="mt-6 max-w-md leading-relaxed text-cream/90">
            {text}
          </Reveal>

          <RevealGroup as="dl" gap={0.08} delay={0.1} className="mt-8 border-t border-cream/30">
            {hours.map((group) => (
              <HoursRow key={group.label} label={group.label} value={formatRange(group)} />
            ))}
            <HoursRow label="Delivery" value={`Within ${delivery.maxKm} km`} />
          </RevealGroup>

          <RevealGroup as="ul" gap={0.08} className="mt-8 space-y-3 text-sm text-cream">
            <RevealItem as="li" y={14} className="flex items-center gap-2">
              <PinIcon className="size-4 shrink-0 scale-[1.2]" />
              <span>Collection: {address}</span>
            </RevealItem>
            <RevealItem as="li" y={14}>
              <a href={phone.href} className={contactLink}>
                <PhoneIcon className="size-4 shrink-0 scale-[1.15]" />
                {phone.display}
              </a>
            </RevealItem>
            <RevealItem as="li" y={14}>
              <a href={whatsapp.href} target="_blank" rel="noopener noreferrer" className={contactLink}>
                <WhatsAppIcon className="size-4 shrink-0" />
                {whatsapp.display}
              </a>
            </RevealItem>
          </RevealGroup>

          <Reveal className="mt-8 flex flex-wrap gap-4">
            <Button href={phone.href} variant="light" size="lg">
              Call now
            </Button>
            <Button href={directionsHref} variant="dark" size="lg" target="_blank" rel="noopener noreferrer">
              Get directions
            </Button>
          </Reveal>
        </div>
      </div>

      <div className="relative order-first h-72 overflow-hidden bg-maroon sm:h-96 lg:order-none lg:h-auto">
        {/* The photo starts slightly zoomed in and slowly settles. */}
        <m.div
          className="absolute inset-0"
          initial={{ scale: 1.12 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.8, ease: EASE_OUT }}
        >
          <FadeImage src={image.src} alt={image.alt} className="size-full object-cover" />
        </m.div>
        <OpenStatusTag hours={hours} timeZone={timeZone} className="absolute left-5 top-5" />
      </div>
    </section>
  );
}
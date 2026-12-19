import { deliveryPartners, deliveryPartnersContent } from '../../data/content';
import { Reveal, RevealGroup, RevealItem } from '../../motion/Reveal';

// Different treatments so the names read like separate brand marks.
const nameStyles = {
  display: 'font-display text-3xl uppercase tracking-wide sm:text-4xl',
  sans: 'text-2xl font-bold tracking-tight sm:text-3xl',
  italic: 'font-display text-3xl italic sm:text-4xl',
};

export default function DeliveryPartners() {
  return (
    <section aria-labelledby="partners-heading" className="bg-white">
      <div className="mx-auto max-w-7xl px-5 py-12 text-center sm:px-8 sm:py-14">
        <Reveal as="h2" id="partners-heading" className="font-display text-xl uppercase tracking-wide text-brand-red">
          {deliveryPartnersContent.heading}
        </Reveal>

        <RevealGroup as="ul" gap={0.1} delay={0.15} className="mt-8 flex flex-wrap items-center justify-center gap-x-14 gap-y-6">
          {deliveryPartners.map((partner) => (
            <RevealItem as="li" key={partner.id} y={16}>
              <a
                href={partner.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Order on ${partner.name} (opens in a new tab)`}
                className="inline-block text-brand-red transition-[color,transform,translate,scale] duration-300 ease-out hover:-translate-y-0.5 hover:scale-105 hover:text-maroon focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-red"
              >
                {partner.logo ? (
                  <img src={partner.logo} alt={partner.name} className="h-8 w-auto sm:h-10" />
                ) : (
                  <span className={nameStyles[partner.style] ?? nameStyles.sans}>{partner.name}</span>
                )}
              </a>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
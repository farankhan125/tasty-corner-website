import { footerContent } from '../../data/content';
import { Reveal, RevealGroup, RevealItem } from '../../motion/Reveal';
import FooterLinkGroup from '../ui/FooterLinkGroup';
import { FacebookIcon, PhoneIcon, TiktokIcon } from '../ui/icons';
import Logo from '../ui/Logo';
import NewsletterForm from '../ui/NewsletterForm';

const socialIcons = {
  phone: PhoneIcon,
  facebook: FacebookIcon,
  tiktok: TiktokIcon,
};

const socialIconScales = {
  phone: 'scale-[1.15]',
  facebook: 'scale-100',
  tiktok: 'scale-100',
};

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow';

// reserveBasketSpace keeps the bottom bar readable above the floating basket.
export default function Footer({ reserveBasketSpace = false }) {
  const { tagline, columns, newsletter, socials, legal, copyright, note, poweredBy } = footerContent;

  return (
    <footer id="footer" className="bg-footer text-cream">
      <div
        className={`mx-auto max-w-7xl px-5 pt-14 transition-[padding] duration-300 ease-out sm:px-8 lg:pt-16 ${reserveBasketSpace ? 'pb-28' : 'pb-8'}`}
      >
        <RevealGroup gap={0.12} className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <RevealItem className="lg:col-span-3">
            <Logo className="h-20 w-auto" />
            <p className="mt-4 max-w-56 text-sm leading-relaxed text-cream/80">{tagline}</p>
            <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand-yellow">{note}</p>
          </RevealItem>

          <RevealItem className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-[0.8fr_1fr_1.8fr] lg:col-span-5">
            {columns.map((column, index) => (
              <FooterLinkGroup
                key={column.title}
                title={column.title}
                links={column.links}
                // on phones the columns sit two per row, so the last (Contact) column takes the full width
                className={index === columns.length - 1 ? 'col-span-2 sm:col-span-1' : ''}
              />
            ))}
          </RevealItem>

          <RevealItem className="min-w-0 lg:col-span-4">
            <h3 className="font-display text-2xl uppercase tracking-wide">{newsletter.heading}</h3>
            <div className="mt-4">
              <NewsletterForm
                placeholder={newsletter.placeholder}
                buttonLabel={newsletter.button}
                successMessage={newsletter.success}
              />
            </div>
            <ul className="mt-5 flex items-center gap-4">
              {socials.map((social) => {
                const Icon = socialIcons[social.id];
                return (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      {...(social.external && { target: '_blank', rel: 'noopener noreferrer' })}
                      aria-label={social.label}
                      className={`block transition-[color,transform,translate] duration-200 hover:-translate-y-0.5 hover:text-brand-yellow ${focusRing}`}
                    >
                      <Icon className={`size-5 ${socialIconScales[social.id] ?? ''}`} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </RevealItem>
        </RevealGroup>

        <Reveal className="mt-12 flex flex-col items-center gap-5 border-t border-cream/15 pt-6 text-xs text-cream/70 md:flex-row md:justify-between">
          <div className="flex flex-col items-center gap-3 uppercase tracking-wider md:flex-row md:gap-6">
            <p>{copyright}</p>
            <ul className="flex items-center gap-5">
              {legal.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className={`transition-colors hover:text-brand-yellow ${focusRing}`}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <a
            href={poweredBy.href}
            target="_blank"
            rel="noopener"
            className={`group inline-flex min-h-11 items-center gap-2 rounded-full border border-cream/20 bg-cream/5 px-5 transition-colors hover:border-brand-yellow hover:bg-cream/10 ${focusRing}`}
          >
            <span>Powered by</span>
            <span className="text-sm font-bold text-cream transition-colors group-hover:text-brand-yellow">
              {poweredBy.name}
            </span>
            <svg
              viewBox="0 0 24 24"
              className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </a>
        </Reveal>
      </div>
    </footer>
  );
}
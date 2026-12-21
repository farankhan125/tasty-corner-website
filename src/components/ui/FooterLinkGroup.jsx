import { useCartDrawer } from '../../hooks/useCartDrawer';
import SmartLink from './SmartLink';

const linkStyles =
  'text-cream/90 transition-colors hover:text-brand-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow';

export default function FooterLinkGroup({ title, links, className = '' }) {
  const { open: openCart } = useCartDrawer();

  return (
    <div className={className}>
      <h3 className="font-display text-xl uppercase tracking-wide text-coral">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.label}>
            {link.action === 'cart' ? (
              <button type="button" onClick={openCart} className={linkStyles}>
                {link.label}
              </button>
            ) : (
              <SmartLink
                href={link.href}
                {...(link.external && { target: '_blank', rel: 'noopener noreferrer' })}
                className={`${linkStyles} ${link.icon ? 'inline-flex items-center gap-2' : ''}`}
              >
                {link.label}
              </SmartLink>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
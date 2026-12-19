import { siteConfig } from '../../data/content';

// Picks up src/assets/logo.svg, .png, .webp or .jpg (first one found, in that order),
// so swapping the logo file never means editing imports.
const logos = import.meta.glob('../../assets/logo.{svg,png,webp,jpg}', { eager: true, import: 'default' });
const logoPath = ['svg', 'png', 'webp', 'jpg']
  .map((ext) => `../../assets/logo.${ext}`)
  .find((path) => path in logos);

export default function Logo({ className = '' }) {
  return <img src={logos[logoPath]} alt={siteConfig.name} className={className} />;
}
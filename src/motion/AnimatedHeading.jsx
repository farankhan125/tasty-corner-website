import { m } from 'motion/react';
import { EASE_OUT, VIEWPORT, stagger } from './tokens';

const word = {
  hidden: { y: '105%' },
  show: { y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
};

// A heading whose words rise out of a hidden line, one after another.
// inView: play when scrolled into view (sections). Otherwise play on load (page titles, hero).
export default function AnimatedHeading({ as = 'h2', text, className = '', id, inView = true, delay = 0 }) {
  const Tag = m[as];
  const trigger = inView ? { whileInView: 'show', viewport: VIEWPORT } : { animate: 'show' };
  const words = text.split(' ');

  return (
    <Tag id={id} aria-label={text} className={className} initial="hidden" variants={stagger(0.07, delay)} {...trigger}>
      {words.map((item, index) => (
        <span key={`${item}-${index}`}>
          <span aria-hidden="true" className="-my-[0.2em] inline-block overflow-hidden py-[0.2em] align-bottom">
            <m.span className="inline-block" variants={word}>
              {item}
            </m.span>
          </span>
          {index < words.length - 1 && ' '}
        </span>
      ))}
    </Tag>
  );
}
import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';
import Collapse from '../../motion/Collapse';
import { EASE_OUT, SPRING_POP } from '../../motion/tokens';
import Button from './Button';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function NewsletterForm({ placeholder, buttonLabel, successMessage }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'error' | 'success'

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus('error');
      return;
    }
    // TODO: send `email` to a mailing service (Mailchimp, Brevo, etc.) once a backend exists.
    setStatus('success');
    setEmail('');
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === 'success' ? (
        <m.p
          key="success"
          role="status"
          className="rounded-2xl bg-cream/10 px-5 py-4 font-semibold text-cream"
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={SPRING_POP}
        >
          {successMessage}
        </m.p>
      ) : (
        <m.form
          key="form"
          onSubmit={handleSubmit}
          noValidate
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
        >
          <div className="flex items-center rounded-full bg-cream p-1.5 shadow-[0_3px_0_rgba(0,0,0,0.3)] transition-shadow focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-yellow">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              placeholder={placeholder}
              aria-invalid={status === 'error'}
              aria-describedby={status === 'error' ? 'newsletter-error' : undefined}
              className="min-w-0 flex-1 bg-transparent px-4 text-cocoa outline-none placeholder:text-cocoa/60"
            />
            <Button as="button" type="submit" variant="red" className="shrink-0">
              {buttonLabel}
            </Button>
          </div>
          <Collapse show={status === 'error'}>
            <p id="newsletter-error" role="alert" className="pl-4 pt-2 text-sm text-brand-yellow">
              Please enter a valid email address.
            </p>
          </Collapse>
        </m.form>
      )}
    </AnimatePresence>
  );
}